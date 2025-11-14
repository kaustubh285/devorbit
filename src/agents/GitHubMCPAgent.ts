import * as vscode from 'vscode';
import { IMCPAgent, AgentResult, AgentState } from '../types/mcp.types';
import { IAIService, TodoGenerationRequest } from '../services/AIService';
import { ITodoManager } from '../types/todo.types';
import { IStorageService } from '../services/StorageService';
import { createGitHubRateLimiter, APIRateLimiter } from '../utils/rateLimiter';

/**
 * GitHub configuration
 */
interface GitHubConfig {
  /** GitHub repository owner */
  owner?: string;
  
  /** GitHub repository name */
  repo?: string;
  
  /** Monitor pull requests */
  monitorPRs?: boolean;
  
  /** Monitor issues */
  monitorIssues?: boolean;
  
  /** Last processed timestamp */
  lastProcessedTimestamp?: string;
}

/**
 * GitHub MCP Agent
 * Monitors GitHub PRs and issues using the official GitHub MCP server
 * and creates intelligent todos using AI
 */
export class GitHubMCPAgent implements IMCPAgent {
  readonly id = 'github-mcp-agent';
  readonly name = 'GitHub Monitor';
  readonly updateInterval = 15 * 60 * 1000; // 15 minutes
  state: AgentState = 'stopped';

  private config: GitHubConfig = {
    monitorPRs: true,
    monitorIssues: true
  };
  private rateLimiter: APIRateLimiter;

  constructor(
    private readonly aiService: IAIService,
    private readonly todoManager: ITodoManager,
    private readonly storageService: IStorageService
  ) {
    this.rateLimiter = createGitHubRateLimiter();
  }

  async initialize(): Promise<void> {
    // Load configuration from storage
    this.config = await this.storageService.get<GitHubConfig>(
      'github.config',
      'global'
    ) || { monitorPRs: true, monitorIssues: true };

    // Check if GitHub MCP is configured
    const mcpConfigured = await this.isGitHubMCPConfigured();
    
    if (!mcpConfigured) {
      vscode.window.showWarningMessage(
        'GitHub MCP server is not configured. Please configure it in your MCP settings.',
        'Configure MCP'
      ).then(action => {
        if (action === 'Configure MCP') {
          vscode.commands.executeCommand('workbench.action.openSettings', 'mcp');
        }
      });
    }

    console.log('GitHub MCP Agent initialized');
  }

  async execute(): Promise<AgentResult> {
    try {
      // Check if GitHub MCP is available
      const mcpAvailable = await this.isGitHubMCPConfigured();
      if (!mcpAvailable) {
        return {
          success: false,
          error: 'GitHub MCP server not configured',
          timestamp: new Date()
        };
      }

      const items: unknown[] = [];

      // Fetch pull requests if enabled
      if (this.config.monitorPRs) {
        const prs = await this.fetchPullRequests();
        items.push(...prs.map(pr => ({ ...pr, type: 'pr' })));
      }

      // Fetch issues if enabled
      if (this.config.monitorIssues) {
        const issues = await this.fetchIssues();
        items.push(...issues.map(issue => ({ ...issue, type: 'issue' })));
      }

      if (items.length === 0) {
        console.log('No new GitHub items found');
        return {
          success: true,
          data: { itemsProcessed: 0 },
          timestamp: new Date()
        };
      }

      // Use AI to generate intelligent todos from GitHub items
      const request: TodoGenerationRequest = {
        source: 'github',
        data: items,
        context: `These are GitHub pull requests and issues that need attention.
                  For PRs, create todos for code review with specific areas to check.
                  For issues, create todos with implementation steps.`
      };

      const generatedTodos = await this.aiService.generateTodos(request);

      // Create todos in the system
      let todosCreated = 0;
      for (const todo of generatedTodos) {
        await this.todoManager.addTodo(
          todo.title,
          this.formatTodoDescription(todo)
        );
        todosCreated++;
      }

      // Update last processed timestamp
      this.config.lastProcessedTimestamp = new Date().toISOString();
      await this.storageService.set('github.config', this.config, 'global');

      // Show notification
      if (todosCreated > 0) {
        vscode.window.showInformationMessage(
          `Created ${todosCreated} todo${todosCreated > 1 ? 's' : ''} from GitHub`
        );
      }

      return {
        success: true,
        data: { itemsProcessed: items.length, todosCreated },
        timestamp: new Date()
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.error('GitHub MCP Agent error:', errorMessage);
      
      return {
        success: false,
        error: errorMessage,
        timestamp: new Date()
      };
    }
  }

  async shutdown(): Promise<void> {
    console.log('GitHub MCP Agent shutdown');
  }

  /**
   * Check if GitHub MCP server is configured
   */
  private async isGitHubMCPConfigured(): Promise<boolean> {
    try {
      // Check if GitHub MCP tools are available
      const tools = vscode.lm.tools;
      return Array.from(tools).some((tool: vscode.LanguageModelToolInformation) => 
        tool.name.startsWith('github_') || 
        tool.name.includes('github')
      );
    } catch (error) {
      return false;
    }
  }

  /**
   * Fetch pull requests from GitHub using MCP tools with rate limiting
   */
  private async fetchPullRequests(): Promise<unknown[]> {
    try {
      // Execute with rate limiting
      return await this.rateLimiter.execute(async () => {
        const tools = vscode.lm.tools;
        const prTool = Array.from(tools).find((tool: vscode.LanguageModelToolInformation) => 
          tool.name === 'github_list_pull_requests' ||
          tool.name === 'github_list_prs' ||
          tool.name.includes('pull_request')
        );

        if (!prTool) {
          console.log('GitHub PR tool not found');
          return [];
        }

        // Prepare parameters
        const params: Record<string, unknown> = {
          state: 'open'
        };

        if (this.config.owner && this.config.repo) {
          params.owner = this.config.owner;
          params.repo = this.config.repo;
        }

        // Invoke the MCP tool
        const result = await vscode.lm.invokeTool(
          prTool.name,
          params,
          new vscode.CancellationTokenSource().token
        );

        // Parse the result
        const resultContent = result.content;
        let resultText = '';
        
        if (Array.isArray(resultContent)) {
          resultText = resultContent.map(item => 
            typeof item === 'string' ? item : JSON.stringify(item)
          ).join('');
        } else {
          resultText = String(resultContent);
        }

        const prs = JSON.parse(resultText);
        return Array.isArray(prs) ? prs : [prs];
      });
    } catch (error) {
      console.error('Failed to fetch GitHub PRs:', error);
      return [];
    }
  }

  /**
   * Fetch issues from GitHub using MCP tools with rate limiting
   */
  private async fetchIssues(): Promise<unknown[]> {
    try {
      // Execute with rate limiting
      return await this.rateLimiter.execute(async () => {
        const tools = vscode.lm.tools;
        const issueTool = Array.from(tools).find((tool: vscode.LanguageModelToolInformation) => 
          tool.name === 'github_list_issues' ||
          tool.name === 'github_get_issues' ||
          tool.name.includes('issue')
        );

        if (!issueTool) {
          console.log('GitHub issue tool not found');
          return [];
        }

        // Prepare parameters
        const params: Record<string, unknown> = {
          state: 'open'
        };

        if (this.config.owner && this.config.repo) {
          params.owner = this.config.owner;
          params.repo = this.config.repo;
        }

        // Invoke the MCP tool
        const result = await vscode.lm.invokeTool(
          issueTool.name,
          params,
          new vscode.CancellationTokenSource().token
        );

        // Parse the result
        const resultContent = result.content;
        let resultText = '';
        
        if (Array.isArray(resultContent)) {
          resultText = resultContent.map(item => 
            typeof item === 'string' ? item : JSON.stringify(item)
          ).join('');
        } else {
          resultText = String(resultContent);
        }

        const issues = JSON.parse(resultText);
        return Array.isArray(issues) ? issues : [issues];
      });
    } catch (error) {
      console.error('Failed to fetch GitHub issues:', error);
      return [];
    }
  }

  /**
   * Format todo description with subtasks and notes
   */
  private formatTodoDescription(todo: Record<string, unknown>): string {
    let description = String(todo.description || '');

    if (Array.isArray(todo.subtasks) && todo.subtasks.length > 0) {
      description += '\n\nSubtasks:\n';
      todo.subtasks.forEach((subtask: unknown, index: number) => {
        description += `${index + 1}. ${String(subtask)}\n`;
      });
    }

    if (todo.notes) {
      description += `\n\nNotes:\n${String(todo.notes)}`;
    }

    return description;
  }
}
