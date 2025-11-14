import * as vscode from 'vscode';
import { IMCPAgent, AgentResult, AgentState } from '../types/mcp.types';
import { IAIService, TodoGenerationRequest } from '../services/AIService';
import { ITodoManager } from '../types/todo.types';
import { IStorageService } from '../services/StorageService';
import { createSentryRateLimiter, APIRateLimiter } from '../utils/rateLimiter';

/**
 * Sentry configuration
 */
interface SentryConfig {
  /** Sentry organization slug */
  organization?: string;
  
  /** Sentry project slugs to monitor */
  projects?: string[];
  
  /** Last processed issue timestamp */
  lastProcessedTimestamp?: string;
}

/**
 * Sentry MCP Agent
 * Monitors Sentry errors using the official Sentry MCP server
 * and creates intelligent todos using AI
 */
export class SentryMCPAgent implements IMCPAgent {
  readonly id = 'sentry-mcp-agent';
  readonly name = 'Sentry Error Monitor';
  readonly updateInterval = 10 * 60 * 1000; // 10 minutes
  state: AgentState = 'stopped';

  private config: SentryConfig = {};
  private rateLimiter: APIRateLimiter;

  constructor(
    private readonly aiService: IAIService,
    private readonly todoManager: ITodoManager,
    private readonly storageService: IStorageService
  ) {
    this.rateLimiter = createSentryRateLimiter();
  }

  async initialize(): Promise<void> {
    // Load configuration from storage
    this.config = await this.storageService.get<SentryConfig>(
      'sentry.config',
      'global'
    ) || {};

    // Check if Sentry MCP is configured
    const mcpConfigured = await this.isSentryMCPConfigured();
    
    if (!mcpConfigured) {
      vscode.window.showWarningMessage(
        'Sentry MCP server is not configured. Please configure it in your MCP settings.',
        'Configure MCP'
      ).then(action => {
        if (action === 'Configure MCP') {
          vscode.commands.executeCommand('workbench.action.openSettings', 'mcp');
        }
      });
    }

    console.log('Sentry MCP Agent initialized');
  }

  async execute(): Promise<AgentResult> {
    try {
      // Check if Sentry MCP is available
      const mcpAvailable = await this.isSentryMCPConfigured();
      if (!mcpAvailable) {
        return {
          success: false,
          error: 'Sentry MCP server not configured',
          timestamp: new Date()
        };
      }

      // Fetch recent issues from Sentry using MCP tools
      const issues = await this.fetchRecentIssues();

      if (issues.length === 0) {
        console.log('No new Sentry issues found');
        return {
          success: true,
          data: { issuesProcessed: 0 },
          timestamp: new Date()
        };
      }

      // Use AI to generate intelligent todos from issues
      const request: TodoGenerationRequest = {
        source: 'sentry',
        data: issues,
        context: `These are recent errors from Sentry that need developer attention. 
                  Each error includes the error message, stack trace, and occurrence count.
                  Create actionable todos with specific debugging steps.`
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
      await this.storageService.set('sentry.config', this.config, 'global');

      // Show notification
      if (todosCreated > 0) {
        vscode.window.showInformationMessage(
          `Created ${todosCreated} todo${todosCreated > 1 ? 's' : ''} from Sentry errors`
        );
      }

      return {
        success: true,
        data: { issuesProcessed: issues.length, todosCreated },
        timestamp: new Date()
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.error('Sentry MCP Agent error:', errorMessage);
      
      return {
        success: false,
        error: errorMessage,
        timestamp: new Date()
      };
    }
  }

  async shutdown(): Promise<void> {
    console.log('Sentry MCP Agent shutdown');
  }

  /**
   * Check if Sentry MCP server is configured
   */
  private async isSentryMCPConfigured(): Promise<boolean> {
    try {
      // Check if sentry MCP tools are available
      const tools = vscode.lm.tools;
      return Array.from(tools).some((tool: vscode.LanguageModelToolInformation) => 
        tool.name.startsWith('sentry_')
      );
    } catch (error) {
      return false;
    }
  }

  /**
   * Fetch recent issues from Sentry using MCP tools with rate limiting
   */
  private async fetchRecentIssues(): Promise<unknown[]> {
    try {
      // Check rate limiter before making request
      const rateLimitInfo = this.rateLimiter.getInfo();
      if (rateLimitInfo.remaining <= 0) {
        console.log(`Sentry rate limit reached. Waiting ${rateLimitInfo.resetIn}ms`);
        throw new Error(`Rate limit exceeded. Try again in ${Math.ceil(rateLimitInfo.resetIn / 1000)} seconds`);
      }

      // Execute with rate limiting
      return await this.rateLimiter.execute(async () => {
        // Use the Sentry MCP tool to list issues
        // The exact tool name depends on the Sentry MCP server implementation
        const tools = vscode.lm.tools;
        const listIssuesTool = Array.from(tools).find((tool: vscode.LanguageModelToolInformation) => 
          tool.name === 'sentry_list_issues' || 
          tool.name === 'sentry_get_issues'
        );

        if (!listIssuesTool) {
          throw new Error('Sentry list issues tool not found');
        }

        // Prepare parameters for the tool
        const params: Record<string, unknown> = {};
        
        if (this.config.organization) {
          params.organization = this.config.organization;
        }
        
        if (this.config.projects && this.config.projects.length > 0) {
          params.project = this.config.projects[0]; // Use first project
        }

        // Add time filter to only get recent issues
        if (this.config.lastProcessedTimestamp) {
          params.start = this.config.lastProcessedTimestamp;
        }

        // Invoke the MCP tool
        const result = await vscode.lm.invokeTool(
          listIssuesTool.name,
          params,
          new vscode.CancellationTokenSource().token
        );

        // Parse the result - result is a LanguageModelToolResult
        const resultContent = result.content;
        let resultText = '';
        
        if (Array.isArray(resultContent)) {
          resultText = resultContent.map(item => 
            typeof item === 'string' ? item : JSON.stringify(item)
          ).join('');
        } else {
          resultText = String(resultContent);
        }

        // The result should be JSON with issue data
        const issues = JSON.parse(resultText);
        
        return Array.isArray(issues) ? issues : [issues];
      });
    } catch (error) {
      console.error('Failed to fetch Sentry issues:', error);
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
