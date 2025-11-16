import * as vscode from 'vscode';
import { StorageService, UIService, ConfigurationService } from './services';
import { TodoManager } from './managers/TodoManager';
import { TodoUIManager } from './managers/TodoUIManager';
import { NotesWebviewProvider } from './ui/NotesWebviewProvider';
import { NotesManager } from './managers/NotesManager';
import { SnippetManager } from './managers/SnippetManager';
import { SnippetUIManager } from './managers/SnippetUIManager';
import { NotificationManager } from './managers/NotificationManager';
import { NotificationUIManager } from './managers/NotificationUIManager';
import { QuickLinkManager } from './managers/QuickLinkManager';
import { QuickLinkUIManager } from './managers/QuickLinkUIManager';
import { FocusManager } from './managers/FocusManager';
import { FocusUIManager } from './managers/FocusUIManager';
import { QuickLinkTreeProvider } from './ui/QuickLinkTreeProvider';
import { AIService } from './services/AIService';
import { MCPAgentManager } from './managers/MCPAgentManager';
import { UniversalMCPManager } from './managers/UniversalMCPManager';
import { MCPOrchestrator } from './orchestrator/MCPOrchestrator';
import { UniversalMCPAgent } from './agents/UniversalMCPAgent';
import { MCPToolTreeProvider } from './ui/MCPToolTreeProvider';
import { SentryMCPAgent } from './agents/SentryMCPAgent';
import { GitHubMCPAgent } from './agents/GitHubMCPAgent';

// Store manager instances for dynamic enable/disable
interface ManagerInstances {
  todoManager?: TodoManager;
  todoUIManager?: TodoUIManager;
  notesManager?: NotesManager;
  notesWebviewProvider?: NotesWebviewProvider;
  snippetManager?: SnippetManager;
  snippetUIManager?: SnippetUIManager;
  focusManager?: FocusManager;
  focusUIManager?: FocusUIManager;
  quickLinkManager?: QuickLinkManager;
  quickLinkUIManager?: QuickLinkUIManager;
  quickLinkTreeProvider?: QuickLinkTreeProvider;
  notificationManager?: NotificationManager;
  notificationUIManager?: NotificationUIManager;
  mcpOrchestrator?: MCPOrchestrator;
  mcpAgentManager?: MCPAgentManager;
  universalMCPManager?: UniversalMCPManager;
  sentryAgent?: SentryMCPAgent;
  githubAgent?: GitHubMCPAgent;
  universalAgent?: UniversalMCPAgent;
}

// Store core services
interface CoreServices {
  storage: StorageService;
  ui: UIService;
  config: ConfigurationService;
  ai?: AIService;
}

const managers: ManagerInstances = {};
let services: CoreServices;

/**
 * Extension activation function
 * Called when the extension is activated
 */
export async function activate(context: vscode.ExtensionContext): Promise<void> {
  console.log('Dev Productivity Hub: Starting activation...');

  try {
    // Step 1: Initialize core services
    await initializeServices(context);
    console.log('✓ Core services initialized');

    // Step 2: Validate configuration
    await validateConfiguration();
    console.log('✓ Configuration validated');

    // Step 3: Initialize managers based on feature flags
    await initializeManagers(context);
    console.log('✓ Managers initialized');

    // Step 4: Register all VS Code commands
    registerCommands(context);
    console.log('✓ Commands registered');

    // Step 5: Register UI components
    registerUIComponents(context);
    console.log('✓ UI components registered');

    // Step 6: Set up MCP Orchestrator and agents
    // Temporarily disabled due to initialization issues
    // await initializeMCPAgents(context);
    console.log('✓ MCP agents initialization skipped');

    // Step 7: Set up configuration change listeners
    setupConfigurationListeners(context);
    console.log('✓ Configuration listeners set up');

    console.log('Dev Productivity Hub: Activation complete! 🚀');
  } catch (error) {
    console.error('Dev Productivity Hub: Activation failed:', error);
    vscode.window.showErrorMessage(`Failed to activate Dev Productivity Hub: ${error}`);
    throw error;
  }
}

/**
 * Initialize core services (Storage, UI, Configuration, AI)
 */
async function initializeServices(context: vscode.ExtensionContext): Promise<void> {
  const storageService = new StorageService(context);
  const uiService = new UIService();
  const configService = new ConfigurationService(context);
  
  // Initialize AI service if enabled
  const config = await configService.getConfig();
  let aiService: AIService | undefined;
  if (config.ai.enabled) {
    try {
      aiService = new AIService();
      console.log('AI Service initialized');
    } catch (error) {
      console.warn('AI Service initialization failed:', error);
      vscode.window.showWarningMessage('AI features are unavailable. GitHub Copilot may not be installed.');
    }
  }

  services = {
    storage: storageService,
    ui: uiService,
    config: configService,
    ai: aiService
  };
}

/**
 * Validate configuration and show errors if any
 */
async function validateConfiguration(): Promise<void> {
  const validation = await services.config.validateConfig();
  if (!validation.valid) {
    console.warn('Configuration validation errors:', validation.errors);
    services.config.showValidationErrors(validation.errors);
  }
}

/**
 * Initialize all managers based on feature flags
 */
async function initializeManagers(context: vscode.ExtensionContext): Promise<void> {
  const config = await services.config.getConfig();

  // Initialize Notification Manager (always enabled as it's used by other features)
  managers.notificationManager = new NotificationManager(services.storage, services.ui, services.config);
  managers.notificationUIManager = new NotificationUIManager(managers.notificationManager, services.ui, context);
  managers.notificationUIManager.initialize();
  managers.notificationManager.start();
  console.log('  - Notification Manager initialized');

  // Initialize Todo Manager if enabled
  if (config.todo.enabled) {
    managers.todoManager = new TodoManager(services.storage);
    managers.todoUIManager = new TodoUIManager(managers.todoManager, services.ui, context);
    console.log('  - Todo Manager initialized');
  }

  // Initialize Notes with Webview (always enabled)
  managers.notesManager = new NotesManager(services.storage);
  managers.notesWebviewProvider = new NotesWebviewProvider(context.extensionUri, managers.notesManager);
  context.subscriptions.push(
    vscode.window.registerWebviewViewProvider('devProductivityHub.notesView', managers.notesWebviewProvider)
  );
  console.log('  - Notes Webview Provider initialized');

  // Initialize Quick Links Manager (always enabled)
  managers.quickLinkManager = new QuickLinkManager(services.storage);
  managers.quickLinkUIManager = new QuickLinkUIManager(managers.quickLinkManager, context);
  managers.quickLinkTreeProvider = new QuickLinkTreeProvider(managers.quickLinkManager);
  console.log('  - Quick Links Manager initialized');

  // Initialize Snippet Manager if enabled
  if (config.snippetBar.enabled) {
    managers.snippetManager = new SnippetManager(services.storage);
    managers.snippetUIManager = new SnippetUIManager(managers.snippetManager, services.ui, context);
    managers.snippetUIManager.initialize();
    console.log('  - Snippet Manager initialized');
  }

  // Initialize Focus Mode Manager if enabled
  if (config.focusMode.enabled) {
    managers.focusManager = new FocusManager(services.storage);
    managers.focusUIManager = new FocusUIManager(managers.focusManager, context);
    
    // Integrate Focus Mode with Notification Manager
    managers.focusManager.setOnSessionComplete(async (session) => {
      if (managers.focusManager && managers.notificationManager) {
        const stats = await managers.focusManager.getStats();
        
        // Send notification through notification manager
        await managers.notificationManager.sendNotification({
          id: `focus-complete-${Date.now()}`,
          title: session.type === 'work' ? 'Focus Session Complete! 🎉' : 'Break Complete!',
          message: session.type === 'work'
            ? `Great work! You've completed ${stats.sessionsToday} session(s) today (${stats.focusTimeToday}min total).`
            : 'Time to get back to work!',
          priority: 'high',
          source: 'focus',
          timestamp: new Date(),
          actions: session.type === 'work'
            ? [
                { label: 'Start Break', command: 'devProductivityHub.startBreak' },
                { label: 'Start Another', command: 'devProductivityHub.startFocus' }
              ]
            : [
                { label: 'Start Focus', command: 'devProductivityHub.startFocus' }
              ]
        });
      }
    });
    
    console.log('  - Focus Mode Manager initialized');
  }
}

/**
 * Register all VS Code commands
 */
function registerCommands(context: vscode.ExtensionContext): void {
  // Todo commands
  registerTodoCommands();
  
  // Snippet commands
  registerSnippetCommands(context);
  
  // Quick Link commands
  registerQuickLinkCommands(context);
  
  // Focus Mode commands
  registerFocusModeCommands(context);
  
  // Notification commands
  registerNotificationCommands(context);
  
  // Settings commands
  registerSettingsCommands(context);
  
  // MCP commands (will be registered in initializeMCPAgents)
}

/**
 * Register Todo-related commands
 */
function registerTodoCommands(): void {
  // Commands will be registered by TodoUIManager when it's initialized
  // This is a placeholder for any additional todo commands
}

/**
 * Register Snippet-related commands
 */
function registerSnippetCommands(context: vscode.ExtensionContext): void {
  context.subscriptions.push(
    vscode.commands.registerCommand('devProductivityHub.addSnippet', async () => {
      if (managers.snippetUIManager) {
        await managers.snippetUIManager.addSnippet();
      } else {
        vscode.window.showWarningMessage('Snippet Manager is disabled. Enable it in settings.');
      }
    })
  );
  
  context.subscriptions.push(
    vscode.commands.registerCommand('devProductivityHub.editSnippet', async (item) => {
      const id = item?.snippet?.id;
      if (id && managers.snippetUIManager) {
        await managers.snippetUIManager.editSnippet(id);
      }
    })
  );
  
  context.subscriptions.push(
    vscode.commands.registerCommand('devProductivityHub.deleteSnippet', async (item) => {
      const id = item?.snippet?.id;
      if (id && managers.snippetUIManager) {
        await managers.snippetUIManager.deleteSnippet(id);
      }
    })
  );
  
  context.subscriptions.push(
    vscode.commands.registerCommand('devProductivityHub.insertSnippet', async (id: string) => {
      if (managers.snippetUIManager) {
        await managers.snippetUIManager.insertSnippet(id);
      }
    })
  );
  
  context.subscriptions.push(
    vscode.commands.registerCommand('devProductivityHub.refreshSnippets', async () => {
      if (managers.snippetUIManager) {
        await managers.snippetUIManager.refresh();
      }
    })
  );
}

/**
 * Register Quick Link commands
 */
function registerQuickLinkCommands(context: vscode.ExtensionContext): void {
  context.subscriptions.push(
    vscode.commands.registerCommand('devProductivityHub.addQuickLink', async () => {
      if (managers.quickLinkUIManager && managers.quickLinkTreeProvider) {
        await managers.quickLinkUIManager.addLink();
        managers.quickLinkTreeProvider.refresh();
      }
    })
  );
  
  context.subscriptions.push(
    vscode.commands.registerCommand('devProductivityHub.editQuickLink', async (item) => {
      const id = item?.link?.id;
      if (id && managers.quickLinkUIManager && managers.quickLinkTreeProvider) {
        await managers.quickLinkUIManager.editLink(id);
        managers.quickLinkTreeProvider.refresh();
      }
    })
  );
  
  context.subscriptions.push(
    vscode.commands.registerCommand('devProductivityHub.deleteQuickLink', async (item) => {
      const id = item?.link?.id;
      if (id && managers.quickLinkUIManager && managers.quickLinkTreeProvider) {
        await managers.quickLinkUIManager.deleteLink(id);
        managers.quickLinkTreeProvider.refresh();
      }
    })
  );
  
  context.subscriptions.push(
    vscode.commands.registerCommand('devProductivityHub.openQuickLink', async (item) => {
      const id = item?.link?.id;
      if (id && managers.quickLinkManager) {
        await managers.quickLinkManager.openLink(id);
      }
    })
  );
  
  context.subscriptions.push(
    vscode.commands.registerCommand('devProductivityHub.refreshQuickLinks', () => {
      if (managers.quickLinkTreeProvider) {
        managers.quickLinkTreeProvider.refresh();
      }
    })
  );
}

/**
 * Register Focus Mode commands
 */
function registerFocusModeCommands(context: vscode.ExtensionContext): void {
  context.subscriptions.push(
    vscode.commands.registerCommand('devProductivityHub.toggleFocus', async () => {
      if (managers.focusUIManager) {
        await managers.focusUIManager.showSessionPicker();
      } else {
        vscode.window.showWarningMessage('Focus Mode is disabled. Enable it in settings.');
      }
    })
  );
  
  context.subscriptions.push(
    vscode.commands.registerCommand('devProductivityHub.startFocus', () => {
      if (managers.focusManager) {
        managers.focusManager.startSession('work');
      } else {
        vscode.window.showWarningMessage('Focus Mode is disabled. Enable it in settings.');
      }
    })
  );
  
  context.subscriptions.push(
    vscode.commands.registerCommand('devProductivityHub.startBreak', () => {
      if (managers.focusManager) {
        managers.focusManager.startSession('shortBreak');
      } else {
        vscode.window.showWarningMessage('Focus Mode is disabled. Enable it in settings.');
      }
    })
  );
  
  context.subscriptions.push(
    vscode.commands.registerCommand('devProductivityHub.pauseFocus', () => {
      if (managers.focusManager) {
        managers.focusManager.pauseSession();
      }
    })
  );
  
  context.subscriptions.push(
    vscode.commands.registerCommand('devProductivityHub.resumeFocus', () => {
      if (managers.focusManager) {
        managers.focusManager.resumeSession();
      }
    })
  );
  
  context.subscriptions.push(
    vscode.commands.registerCommand('devProductivityHub.stopFocus', () => {
      if (managers.focusManager) {
        managers.focusManager.stopSession();
      }
    })
  );
}

/**
 * Register Notification commands
 */
function registerNotificationCommands(context: vscode.ExtensionContext): void {
  context.subscriptions.push(
    vscode.commands.registerCommand('devProductivityHub.createReminder', async () => {
      if (!managers.notificationManager) {
        vscode.window.showWarningMessage('Notification Manager is not available.');
        return;
      }

      const title = await vscode.window.showInputBox({
        prompt: 'Reminder title',
        placeHolder: 'e.g., Take a break'
      });

      if (!title) {
        return;
      }

      const message = await vscode.window.showInputBox({
        prompt: 'Reminder message (optional)',
        placeHolder: 'e.g., You\'ve been working for 2 hours'
      });

      const priorityChoice = await vscode.window.showQuickPick([
        { label: '🔴 High Priority', value: 'high' as const },
        { label: '🟡 Medium Priority', value: 'medium' as const },
        { label: '🟢 Low Priority', value: 'low' as const }
      ], { placeHolder: 'Select priority' });

      if (!priorityChoice) {
        return;
      }

      const delayInput = await vscode.window.showInputBox({
        prompt: 'Delay in minutes (0 for immediate)',
        placeHolder: '0',
        validateInput: (value) => {
          const num = parseInt(value);
          if (isNaN(num) || num < 0) {
            return 'Please enter a valid number';
          }
          return null;
        }
      });

      if (delayInput === undefined) {
        return;
      }

      const delayMinutes = parseInt(delayInput);
      
      // Schedule the reminder
      if (delayMinutes === 0) {
        await managers.notificationManager.sendNotification({
          id: `reminder-${Date.now()}`,
          title,
          message: message || '',
          priority: priorityChoice.value,
          source: 'system',
          timestamp: new Date()
        });
        vscode.window.showInformationMessage('Reminder sent!');
      } else {
        setTimeout(async () => {
          if (managers.notificationManager) {
            await managers.notificationManager.sendNotification({
              id: `reminder-${Date.now()}`,
              title,
              message: message || '',
              priority: priorityChoice.value,
              source: 'system',
              timestamp: new Date()
            });
          }
        }, delayMinutes * 60 * 1000);
        vscode.window.showInformationMessage(`Reminder scheduled for ${delayMinutes} minute(s) from now`);
      }
    })
  );
}

/**
 * Register Settings commands
 */
function registerSettingsCommands(context: vscode.ExtensionContext): void {
  context.subscriptions.push(
    vscode.commands.registerCommand('devProductivityHub.openSettings', async () => {
      await vscode.commands.executeCommand('workbench.action.openSettings', 'devProductivityHub');
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('devProductivityHub.openTodoSettings', async () => {
      await vscode.commands.executeCommand('workbench.action.openSettings', 'devProductivityHub.todo');
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('devProductivityHub.openSnippetSettings', async () => {
      await vscode.commands.executeCommand('workbench.action.openSettings', 'devProductivityHub.snippetBar');
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('devProductivityHub.openFocusModeSettings', async () => {
      await vscode.commands.executeCommand('workbench.action.openSettings', 'devProductivityHub.focusMode');
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('devProductivityHub.openSentrySettings', async () => {
      await vscode.commands.executeCommand('workbench.action.openSettings', 'devProductivityHub.sentry');
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('devProductivityHub.openGitHubSettings', async () => {
      await vscode.commands.executeCommand('workbench.action.openSettings', 'devProductivityHub.github');
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('devProductivityHub.openNotificationSettings', async () => {
      await vscode.commands.executeCommand('workbench.action.openSettings', 'devProductivityHub.notifications');
    })
  );
}

/**
 * Register UI components (tree views, webviews, status bar items)
 */
function registerUIComponents(context: vscode.ExtensionContext): void {
  // Register Quick Links tree view
  if (managers.quickLinkTreeProvider) {
    const quickLinkTreeView = vscode.window.createTreeView('devProductivityHub.quickLinksView', {
      treeDataProvider: managers.quickLinkTreeProvider,
      showCollapseAll: false
    });
    context.subscriptions.push(quickLinkTreeView);
    console.log('  - Quick Links tree view registered');
  }
  
  // Other UI components (Todo, Snippet, Notification views) are registered by their respective UI managers
}

/**
 * Initialize MCP Orchestrator and agents
 */
async function initializeMCPAgents(context: vscode.ExtensionContext): Promise<void> {
  const config = await services.config.getConfig();
  
  // Only initialize MCP if enabled and AI service is available
  if (!config.mcp.enabled) {
    console.log('  - MCP agents disabled in configuration');
    return;
  }
  
  if (!services.ai) {
    console.log('  - MCP agents disabled (AI service not available)');
    return;
  }
  
  try {
    // Create MCP output channel
    const mcpOutputChannel = vscode.window.createOutputChannel('Dev Hub MCP');
    context.subscriptions.push(mcpOutputChannel);
    
    // Create orchestrator
    managers.mcpOrchestrator = new MCPOrchestrator(mcpOutputChannel);
    console.log('  - MCP Orchestrator created');
    
    // Initialize Universal MCP Agent if Todo is enabled
    if (config.todo.enabled && managers.todoManager) {
      managers.universalAgent = new UniversalMCPAgent(
        services.ai,
        managers.todoManager,
        services.storage,
        config.mcp.updateInterval
      );
      
      await managers.mcpOrchestrator.registerAgent(managers.universalAgent);
      await managers.mcpOrchestrator.startAgent(managers.universalAgent.id);
      console.log('  - Universal MCP Agent registered and started');
      
      // Create tree view for MCP tools
      const mcpToolTreeProvider = new MCPToolTreeProvider();
      mcpToolTreeProvider.setAgent(managers.universalAgent);
      const mcpToolTreeView = vscode.window.createTreeView('devProductivityHub.mcpToolsView', {
        treeDataProvider: mcpToolTreeProvider,
        showCollapseAll: false
      });
      context.subscriptions.push(mcpToolTreeView);
      
      // Create managers
      managers.mcpAgentManager = new MCPAgentManager(managers.mcpOrchestrator, context);
      managers.universalMCPManager = new UniversalMCPManager(managers.universalAgent, context);
      
      // Register MCP commands
      registerMCPCommands(context, mcpToolTreeProvider);
    }
    
    // Initialize Sentry Agent if enabled
    if (config.sentry.enabled && managers.todoManager && services.ai) {
      managers.sentryAgent = new SentryMCPAgent(
        services.ai,
        managers.todoManager,
        services.storage
      );
      
      await managers.mcpOrchestrator.registerAgent(managers.sentryAgent);
      await managers.mcpOrchestrator.startAgent(managers.sentryAgent.id);
      console.log('  - Sentry MCP Agent registered and started');
    }
    
    // Initialize GitHub Agent if enabled
    if (config.github.enabled && managers.todoManager && services.ai) {
      managers.githubAgent = new GitHubMCPAgent(
        services.ai,
        managers.todoManager,
        services.storage
      );
      
      await managers.mcpOrchestrator.registerAgent(managers.githubAgent);
      await managers.mcpOrchestrator.startAgent(managers.githubAgent.id);
      console.log('  - GitHub MCP Agent registered and started');
    }
  } catch (error) {
    console.error('Failed to initialize MCP agents:', error);
    vscode.window.showWarningMessage(`MCP agents initialization failed: ${error}`);
  }
}

/**
 * Register MCP-related commands
 */
function registerMCPCommands(context: vscode.ExtensionContext, mcpToolTreeProvider: MCPToolTreeProvider): void {
  context.subscriptions.push(
    vscode.commands.registerCommand('devProductivityHub.showAgentStatus', async () => {
      if (managers.mcpAgentManager) {
        await managers.mcpAgentManager.showAgentStatus();
      }
    })
  );
  
  context.subscriptions.push(
    vscode.commands.registerCommand('devProductivityHub.configureMCPTools', async () => {
      if (managers.universalMCPManager) {
        await managers.universalMCPManager.showToolsConfiguration();
      }
    })
  );
  
  context.subscriptions.push(
    vscode.commands.registerCommand('devProductivityHub.toggleMCPTool', async (toolName: string) => {
      if (managers.universalAgent) {
        const tools = managers.universalAgent.getToolConfigs();
        const tool = tools.find(t => t.toolName === toolName);
        if (tool) {
          await managers.universalAgent.updateToolConfig(toolName, { enabled: !tool.enabled });
          mcpToolTreeProvider.refresh();
          vscode.window.showInformationMessage(
            `${tool.displayName} ${!tool.enabled ? 'enabled' : 'disabled'}`
          );
        }
      }
    })
  );
  
  context.subscriptions.push(
    vscode.commands.registerCommand('devProductivityHub.editMCPToolPrompt', async (item) => {
      const toolName = item?.tool?.toolName;
      if (toolName && managers.universalAgent) {
        const tools = managers.universalAgent.getToolConfigs();
        const tool = tools.find(t => t.toolName === toolName);
        if (tool) {
          const newPrompt = await vscode.window.showInputBox({
            prompt: 'Enter the analysis prompt for AI',
            value: tool.analysisPrompt,
            placeHolder: 'Analyze this data and create actionable todos...'
          });
          if (newPrompt) {
            await managers.universalAgent.updateToolConfig(toolName, { analysisPrompt: newPrompt });
            vscode.window.showInformationMessage('Analysis prompt updated');
          }
        }
      }
    })
  );
  
  context.subscriptions.push(
    vscode.commands.registerCommand('devProductivityHub.testMCPTool', async (item) => {
      const toolName = item?.tool?.toolName;
      if (toolName && managers.universalAgent) {
        const tools = managers.universalAgent.getToolConfigs();
        const tool = tools.find(t => t.toolName === toolName);
        if (tool) {
          vscode.window.showInformationMessage(`Testing ${tool.displayName}...`);
          const wasEnabled = tool.enabled;
          if (!wasEnabled) {
            await managers.universalAgent.updateToolConfig(toolName, { enabled: true });
          }
          const result = await managers.universalAgent.execute();
          if (!wasEnabled) {
            await managers.universalAgent.updateToolConfig(toolName, { enabled: false });
          }
          if (result.success) {
            const todosCreated = (result.data as { todosCreated?: number })?.todosCreated || 0;
            vscode.window.showInformationMessage(
              `Test complete! Created ${todosCreated} todo${todosCreated !== 1 ? 's' : ''}`
            );
          } else {
            vscode.window.showErrorMessage(`Test failed: ${result.error}`);
          }
        }
      }
    })
  );
  
  context.subscriptions.push(
    vscode.commands.registerCommand('devProductivityHub.refreshMCPTools', async () => {
      if (managers.universalAgent) {
        await managers.universalAgent.initialize();
        mcpToolTreeProvider.refresh();
        vscode.window.showInformationMessage('MCP tools refreshed');
      }
    })
  );
  
  context.subscriptions.push(
    vscode.commands.registerCommand('devProductivityHub.enableAgent', async () => {
      if (managers.mcpAgentManager) {
        await managers.mcpAgentManager.enableAgent();
      }
    })
  );
  
  context.subscriptions.push(
    vscode.commands.registerCommand('devProductivityHub.disableAgent', async () => {
      if (managers.mcpAgentManager) {
        await managers.mcpAgentManager.disableAgent();
      }
    })
  );
  
  context.subscriptions.push(
    vscode.commands.registerCommand('devProductivityHub.triggerAgent', async () => {
      if (managers.mcpAgentManager) {
        await managers.mcpAgentManager.triggerAgent();
      }
    })
  );
  
  context.subscriptions.push(
    vscode.commands.registerCommand('devProductivityHub.debugMCPTools', async () => {
      const tools = Array.from(vscode.lm.tools);
      const toolInfo = tools.map(t => `- ${t.name}: ${t.description || 'No description'}`).join('\n');
      
      const doc = await vscode.workspace.openTextDocument({
        content: `Available MCP Tools\n${'='.repeat(50)}\n\nTotal: ${tools.length} tools\n\n${toolInfo || 'No tools found'}`,
        language: 'markdown'
      });
      await vscode.window.showTextDocument(doc);
    })
  );
}

/**
 * Set up configuration change listeners
 */
function setupConfigurationListeners(context: vscode.ExtensionContext): void {
  context.subscriptions.push(
    services.config.onConfigChange(async (newConfig) => {
      console.log('Configuration changed, validating...');
      
      // Validate new configuration
      const validation = await services.config.validateConfig();
      if (!validation.valid) {
        console.warn('Configuration validation errors:', validation.errors);
        services.config.showValidationErrors(validation.errors);
      }
      
      // Handle Todo Manager enable/disable
      if (newConfig.todo.enabled && !managers.todoManager) {
        managers.todoManager = new TodoManager(services.storage);
        managers.todoUIManager = new TodoUIManager(managers.todoManager, services.ui, context);
        console.log('Todo Manager enabled');
        vscode.window.showInformationMessage('Todo Manager enabled');
      } else if (!newConfig.todo.enabled && managers.todoManager) {
        managers.todoManager = undefined;
        managers.todoUIManager = undefined;
        console.log('Todo Manager disabled');
        vscode.window.showInformationMessage('Todo Manager disabled. Restart VS Code to fully apply changes.');
      }
      
      // Handle Snippet Manager enable/disable
      if (newConfig.snippetBar.enabled && !managers.snippetManager) {
        managers.snippetManager = new SnippetManager(services.storage);
        managers.snippetUIManager = new SnippetUIManager(managers.snippetManager, services.ui, context);
        managers.snippetUIManager.initialize();
        console.log('Snippet Manager enabled');
        vscode.window.showInformationMessage('Snippet Manager enabled');
      } else if (!newConfig.snippetBar.enabled && managers.snippetManager) {
        managers.snippetManager = undefined;
        managers.snippetUIManager = undefined;
        console.log('Snippet Manager disabled');
        vscode.window.showInformationMessage('Snippet Manager disabled. Restart VS Code to fully apply changes.');
      }
      
      // Handle Focus Mode enable/disable
      if (newConfig.focusMode.enabled && !managers.focusManager) {
        managers.focusManager = new FocusManager(services.storage);
        managers.focusUIManager = new FocusUIManager(managers.focusManager, context);
        
        // Re-integrate with notification manager
        managers.focusManager.setOnSessionComplete(async (session) => {
          if (managers.focusManager && managers.notificationManager) {
            const stats = await managers.focusManager.getStats();
            await managers.notificationManager.sendNotification({
              id: `focus-complete-${Date.now()}`,
              title: session.type === 'work' ? 'Focus Session Complete! 🎉' : 'Break Complete!',
              message: session.type === 'work'
                ? `Great work! You've completed ${stats.sessionsToday} session(s) today (${stats.focusTimeToday}min total).`
                : 'Time to get back to work!',
              priority: 'high',
              source: 'focus',
              timestamp: new Date(),
              actions: session.type === 'work'
                ? [
                    { label: 'Start Break', command: 'devProductivityHub.startBreak' },
                    { label: 'Start Another', command: 'devProductivityHub.startFocus' }
                  ]
                : [
                    { label: 'Start Focus', command: 'devProductivityHub.startFocus' }
                  ]
            });
          }
        });
        
        console.log('Focus Mode enabled');
        vscode.window.showInformationMessage('Focus Mode enabled');
      } else if (!newConfig.focusMode.enabled && managers.focusManager) {
        managers.focusManager.stopSession();
        managers.focusManager = undefined;
        managers.focusUIManager = undefined;
        console.log('Focus Mode disabled');
        vscode.window.showInformationMessage('Focus Mode disabled');
      }
      
      // Handle MCP agents enable/disable
      if (newConfig.sentry.enabled && !managers.sentryAgent && managers.mcpOrchestrator && managers.todoManager && services.ai) {
        managers.sentryAgent = new SentryMCPAgent(services.ai, managers.todoManager, services.storage);
        await managers.mcpOrchestrator.registerAgent(managers.sentryAgent);
        await managers.mcpOrchestrator.startAgent(managers.sentryAgent.id);
        console.log('Sentry Agent enabled');
        vscode.window.showInformationMessage('Sentry monitoring enabled');
      } else if (!newConfig.sentry.enabled && managers.sentryAgent && managers.mcpOrchestrator) {
        await managers.mcpOrchestrator.stopAgent(managers.sentryAgent.id);
        managers.sentryAgent = undefined;
        console.log('Sentry Agent disabled');
        vscode.window.showInformationMessage('Sentry monitoring disabled');
      }
      
      if (newConfig.github.enabled && !managers.githubAgent && managers.mcpOrchestrator && managers.todoManager && services.ai) {
        managers.githubAgent = new GitHubMCPAgent(services.ai, managers.todoManager, services.storage);
        await managers.mcpOrchestrator.registerAgent(managers.githubAgent);
        await managers.mcpOrchestrator.startAgent(managers.githubAgent.id);
        console.log('GitHub Agent enabled');
        vscode.window.showInformationMessage('GitHub monitoring enabled');
      } else if (!newConfig.github.enabled && managers.githubAgent && managers.mcpOrchestrator) {
        await managers.mcpOrchestrator.stopAgent(managers.githubAgent.id);
        managers.githubAgent = undefined;
        console.log('GitHub Agent disabled');
        vscode.window.showInformationMessage('GitHub monitoring disabled');
      }
    })
  );
}

/**
 * Extension deactivation function
 * Called when the extension is deactivated
 */
export async function deactivate(): Promise<void> {
  console.log('Dev Productivity Hub: Starting deactivation...');
  
  try {
    // Stop all MCP agents
    if (managers.mcpOrchestrator) {
      if (managers.universalAgent) {
        await managers.mcpOrchestrator.stopAgent(managers.universalAgent.id);
        console.log('  - Universal MCP Agent stopped');
      }
      
      if (managers.sentryAgent) {
        await managers.mcpOrchestrator.stopAgent(managers.sentryAgent.id);
        console.log('  - Sentry Agent stopped');
      }
      
      if (managers.githubAgent) {
        await managers.mcpOrchestrator.stopAgent(managers.githubAgent.id);
        console.log('  - GitHub Agent stopped');
      }
    }
    
    // Stop Focus Mode if active
    if (managers.focusManager) {
      managers.focusManager.stopSession();
      console.log('  - Focus Mode session stopped');
    }
    
    // Stop Notification Manager
    if (managers.notificationManager) {
      managers.notificationManager.stop();
      console.log('  - Notification Manager stopped');
    }
    
    // Clear all manager references
    Object.keys(managers).forEach(key => {
      delete managers[key as keyof ManagerInstances];
    });
    
    console.log('Dev Productivity Hub: Deactivation complete');
  } catch (error) {
    console.error('Dev Productivity Hub: Deactivation error:', error);
  }
}
