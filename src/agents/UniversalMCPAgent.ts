import * as vscode from 'vscode';
import { IMCPAgent, AgentResult, AgentState } from '../types/mcp.types';
import { IAIService } from '../services/AIService';
import { ITodoManager } from '../types/todo.types';
import { IStorageService } from '../services/StorageService';

/**
 * MCP Tool configuration
 */
interface MCPToolConfig {
  /** Tool name */
  toolName: string;
  
  /** Display name */
  displayName: string;
  
  /** Parameters to pass to the tool */
  parameters?: Record<string, unknown>;
  
  /** Prompt to send to AI for analysis */
  analysisPrompt: string;
  
  /** Whether this tool is enabled */
  enabled: boolean;
}

/**
 * Universal MCP Agent
 * Works with any MCP tool configured in VS Code
 * Uses AI to analyze tool output and create intelligent todos
 */
export class UniversalMCPAgent implements IMCPAgent {
  readonly id = 'universal-mcp-agent';
  readonly name = 'Universal MCP Monitor';
  readonly updateInterval: number;
  state: AgentState = 'stopped';

  private toolConfigs: MCPToolConfig[] = [];
  private userConsent: boolean | undefined;

  constructor(
    private readonly aiService: IAIService,
    private readonly todoManager: ITodoManager,
    private readonly storageService: IStorageService,
    updateIntervalMinutes: number = 15
  ) {
    this.updateInterval = updateIntervalMinutes * 60 * 1000;
  }

  async initialize(): Promise<void> {
    // Load tool configurations from storage
    const saved = await this.storageService.get<{ tools: MCPToolConfig[] }>(
      'mcp.universal.config',
      'global'
    );

    if (saved?.tools) {
      this.toolConfigs = saved.tools;
    }

    // Discover available MCP tools
    await this.discoverMCPTools();

    console.log('Universal MCP Agent initialized with', this.toolConfigs.length, 'tools');
  }

  async execute(): Promise<AgentResult> {
    try {
      const enabledTools = this.toolConfigs.filter(t => t.enabled);

      if (enabledTools.length === 0) {
        return {
          success: true,
          data: { message: 'No tools enabled' },
          timestamp: new Date()
        };
      }

      // Request user consent
      const hasConsent = await this.requestUserConsent();
      if (!hasConsent) {
        return {
          success: false,
          error: 'User denied Copilot access',
          timestamp: new Date()
        };
      }

      let totalTodosCreated = 0;

      // Process each enabled tool
      for (const toolConfig of enabledTools) {
        try {
          const todosCreated = await this.processToolWithAI(toolConfig);
          totalTodosCreated += todosCreated;
        } catch (error) {
          console.error(`Error processing tool ${toolConfig.toolName}:`, error);
          // Continue with other tools
        }
      }

      if (totalTodosCreated > 0) {
        vscode.window.showInformationMessage(
          `Created ${totalTodosCreated} todo${totalTodosCreated > 1 ? 's' : ''} from MCP tools`
        );
      }

      return {
        success: true,
        data: { todosCreated: totalTodosCreated },
        timestamp: new Date()
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.error('Universal MCP Agent error:', errorMessage);

      return {
        success: false,
        error: errorMessage,
        timestamp: new Date()
      };
    }
  }

  async shutdown(): Promise<void> {
    console.log('Universal MCP Agent shutdown');
  }

  /**
   * Discover available MCP tools from VS Code
   */
  private async discoverMCPTools(): Promise<void> {
    try {
      const tools = vscode.lm.tools;
      const availableTools = Array.from(tools);

      console.log(`Discovered ${availableTools.length} MCP tools`);

      // Add newly discovered tools to config (if not already present)
      for (const tool of availableTools) {
        const exists = this.toolConfigs.some(t => t.toolName === tool.name);
        
        if (!exists) {
          this.toolConfigs.push({
            toolName: tool.name,
            displayName: this.formatToolName(tool.name),
            analysisPrompt: this.generateDefaultPrompt(tool.name),
            enabled: false // Disabled by default
          });
        }
      }

      // Save updated config
      await this.saveConfig();
    } catch (error) {
      console.error('Failed to discover MCP tools:', error);
    }
  }

  /**
   * Process a tool's output with AI using Copilot chat
   */
  private async processToolWithAI(toolConfig: MCPToolConfig): Promise<number> {
    try {
      console.log(`\n${'='.repeat(60)}`);
      console.log(`Processing tool: ${toolConfig.displayName} (${toolConfig.toolName})`);
      console.log(`${'='.repeat(60)}`);
      
      // Get the best available language model
      console.log('Getting language model...');
      const model = await this.getBestModel();
      if (!model) {
        console.log('❌ No language model available');
        vscode.window.showErrorMessage('GitHub Copilot is not available. Please ensure it is installed and activated.');
        return 0;
      }
      console.log(`✓ Using model: ${model.vendor}/${model.family}`);

      // Create a chat prompt that will cause Copilot to use the MCP tool
      const chatPrompt = `${toolConfig.analysisPrompt}

Use the "${toolConfig.toolName}" tool to get the latest data, then analyze it and create actionable todos.

Return your response as a JSON array with this structure:
[
  {
    "title": "Clear, concise todo title",
    "description": "Detailed description with context",
    "priority": "low" | "medium" | "high",
    "tags": ["tag1", "tag2"]
  }
]

Only return the JSON array, no additional text. If there's nothing actionable, return an empty array [].`;

      console.log('\n📝 Sending prompt to Copilot:');
      console.log(chatPrompt.substring(0, 200) + '...');
      console.log(`\n🔧 Requesting tool: ${toolConfig.toolName}`);

      // Send the chat request - Copilot will automatically use the MCP tool
      const messages = [vscode.LanguageModelChatMessage.User(chatPrompt)];
      
      console.log('Sending request to language model...');
      
      let response;
      try {
        response = await model.sendRequest(
          messages,
          {
            // Enable tool use
            tools: [{ name: toolConfig.toolName, description: toolConfig.displayName || toolConfig.toolName }]
          },
          new vscode.CancellationTokenSource().token
        );
        console.log('✓ Received response stream from model');
      } catch (error) {
        console.error('❌ Error sending request to model:', error);
        throw error;
      }

      // Collect the response
      console.log('Collecting response chunks...');
      let aiResponse = '';
      let chunkCount = 0;
      for await (const chunk of response.text) {
        aiResponse += chunk;
        chunkCount++;
        if (chunkCount === 1) {
          console.log(`First chunk received: ${chunk.substring(0, 50)}...`);
        }
      }
      console.log(`✓ Collected ${chunkCount} chunks, total length: ${aiResponse.length} characters`);

      // Log the full AI response for debugging
      console.log(`\n=== AI Response for ${toolConfig.displayName} ===`);
      console.log(aiResponse);
      console.log('=== End AI Response ===\n');

      if (!aiResponse || aiResponse.trim().length === 0) {
        console.log(`AI returned no response for ${toolConfig.toolName}`);
        vscode.window.showWarningMessage(
          `${toolConfig.displayName}: AI returned no response. Check the output channel for details.`,
          'View Logs'
        ).then(action => {
          if (action === 'View Logs') {
            vscode.commands.executeCommand('workbench.action.output.show');
          }
        });
        return 0;
      }

      // Parse AI response
      const todos = this.parseAIResponse(aiResponse);

      if (todos.length === 0) {
        console.log(`No todos parsed from AI response for ${toolConfig.toolName}`);
        console.log('AI response was:', aiResponse.substring(0, 500));
        
        vscode.window.showInformationMessage(
          `${toolConfig.displayName}: No actionable items found.`,
          'View AI Response',
          'View Logs'
        ).then(action => {
          if (action === 'View AI Response') {
            // Show AI response in a new document
            vscode.workspace.openTextDocument({
              content: `AI Response for ${toolConfig.displayName}\n${'='.repeat(50)}\n\n${aiResponse}`,
              language: 'markdown'
            }).then(doc => {
              vscode.window.showTextDocument(doc);
            });
          } else if (action === 'View Logs') {
            vscode.commands.executeCommand('workbench.action.output.show');
          }
        });
        return 0;
      }

      // Create todos
      let todosCreated = 0;
      for (const todo of todos) {
        console.log(`Creating todo: ${todo.title}`);
        await this.todoManager.addTodo(
          todo.title,
          todo.description || ''
        );
        todosCreated++;
      }

      console.log(`Successfully created ${todosCreated} todos from ${toolConfig.displayName}`);
      return todosCreated;
    } catch (error) {
      console.error(`Error processing tool ${toolConfig.toolName}:`, error);
      return 0;
    }
  }

  /**
   * Request user consent to use Copilot with MCP tools
   */
  private async requestUserConsent(): Promise<boolean> {
    if (this.userConsent !== undefined) {
      return this.userConsent;
    }

    const response = await vscode.window.showInformationMessage(
      'Dev Productivity Hub would like to use GitHub Copilot with your configured MCP tools to analyze data and create intelligent todos. This will send prompts to Copilot which will use your MCP tools to fetch data.',
      { modal: true },
      'Allow',
      'Deny'
    );

    this.userConsent = response === 'Allow';
    return this.userConsent;
  }

  /**
   * Get the best available language model
   */
  private async getBestModel(): Promise<vscode.LanguageModelChat | undefined> {
    const modelPreferences = [
      { vendor: 'copilot', family: 'gpt-4o' },
      { vendor: 'copilot', family: 'gpt-4' },
      { vendor: 'copilot', family: 'gpt-3.5-turbo' }
    ];

    for (const selector of modelPreferences) {
      try {
        const models = await vscode.lm.selectChatModels(selector);
        if (models.length > 0) {
          return models[0];
        }
      } catch (error) {
        continue;
      }
    }

    return undefined;
  }

  /**
   * Parse AI response into todo objects
   */
  private parseAIResponse(text: string): Array<{
    title: string;
    description?: string;
    priority?: string;
    tags?: string[];
  }> {
    try {
      console.log('Attempting to parse AI response...');
      
      // Extract JSON from response (handle markdown code blocks)
      const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/) || text.match(/(\[[\s\S]*\])/);
      
      if (!jsonMatch) {
        console.log('No JSON found in response. Full text:', text.substring(0, 200));
        return [];
      }
      
      const jsonText = jsonMatch[1];
      console.log('Extracted JSON text:', jsonText.substring(0, 200));

      const parsed = JSON.parse(jsonText);
      console.log('Parsed JSON successfully:', parsed);

      if (Array.isArray(parsed)) {
        console.log(`Found ${parsed.length} todos in response`);
        return parsed;
      }

      console.log('Parsed result is not an array:', typeof parsed);
      return [];
    } catch (error) {
      console.error('Failed to parse AI response:', error);
      console.error('Response text was:', text.substring(0, 500));
      return [];
    }
  }

  /**
   * Format tool name for display
   */
  private formatToolName(toolName: string): string {
    // Convert "sentry_list_issues" to "Sentry List Issues"
    return toolName
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }

  /**
   * Generate default analysis prompt for a tool
   */
  private generateDefaultPrompt(toolName: string): string {
    const baseName = toolName.split('_')[0];

    const prompts: Record<string, string> = {
      sentry: 'Analyze these Sentry errors and create todos for fixing critical issues. Focus on high-frequency errors and recent regressions.',
      github: 'Analyze these GitHub items (PRs/issues) and create todos for items that need attention. For PRs, focus on review tasks. For issues, focus on implementation tasks.',
      linear: 'Analyze these Linear issues and create todos for high-priority items that need work.',
      slack: 'Analyze these Slack messages and create todos for action items or important discussions that need follow-up.',
      jira: 'Analyze these Jira issues and create todos for items assigned to me or needing attention.'
    };

    return prompts[baseName] || `Analyze this ${baseName} data and create actionable todos for items that need developer attention.`;
  }

  /**
   * Get all tool configurations
   */
  getToolConfigs(): MCPToolConfig[] {
    return this.toolConfigs ? [...this.toolConfigs] : [];
  }

  /**
   * Update a tool configuration
   */
  async updateToolConfig(toolName: string, updates: Partial<MCPToolConfig>): Promise<void> {
    const index = this.toolConfigs.findIndex(t => t.toolName === toolName);

    if (index === -1) {
      throw new Error(`Tool ${toolName} not found`);
    }

    this.toolConfigs[index] = {
      ...this.toolConfigs[index],
      ...updates,
      toolName: this.toolConfigs[index].toolName // Prevent changing tool name
    };

    await this.saveConfig();
  }

  /**
   * Save configuration to storage
   */
  private async saveConfig(): Promise<void> {
    await this.storageService.set(
      'mcp.universal.config',
      { tools: this.toolConfigs },
      'global'
    );
  }
}
