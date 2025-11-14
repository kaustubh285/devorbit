import * as vscode from 'vscode';
import { UniversalMCPAgent } from '../agents/UniversalMCPAgent';

/**
 * Universal MCP Manager
 * Provides UI for managing MCP tool monitoring
 */
export class UniversalMCPManager {
  constructor(
    private readonly agent: UniversalMCPAgent,
    private readonly context: vscode.ExtensionContext
  ) {}

  /**
   * Show MCP tools configuration UI
   */
  async showToolsConfiguration(): Promise<void> {
    const tools = this.agent.getToolConfigs();

    if (tools.length === 0) {
      const action = await vscode.window.showInformationMessage(
        'No MCP tools found. Make sure you have MCP servers configured in VS Code.',
        'Configure MCP',
        'Refresh'
      );

      if (action === 'Configure MCP') {
        vscode.commands.executeCommand('workbench.action.openSettings', 'mcp');
      } else if (action === 'Refresh') {
        await this.agent.initialize();
        await this.showToolsConfiguration();
      }
      return;
    }

    // Create quick pick items
    const items = tools.map(tool => ({
      label: `${tool.enabled ? '$(check)' : '$(circle-outline)'} ${tool.displayName}`,
      description: tool.toolName,
      detail: tool.enabled ? 'Enabled - Click to configure' : 'Disabled - Click to enable',
      tool
    }));

    const selected = await vscode.window.showQuickPick(items, {
      placeHolder: 'Select an MCP tool to configure',
      matchOnDescription: true
    });

    if (selected) {
      await this.showToolActions(selected.tool);
    }
  }

  /**
   * Show actions for a specific tool
   */
  private async showToolActions(tool: any): Promise<void> {
    const actions = [
      {
        label: tool.enabled ? '$(circle-slash) Disable' : '$(check) Enable',
        action: 'toggle'
      },
      {
        label: '$(edit) Edit Analysis Prompt',
        action: 'editPrompt',
        description: 'Customize how AI analyzes this tool\'s output'
      },
      {
        label: '$(gear) Edit Parameters',
        action: 'editParams',
        description: 'Configure parameters passed to the tool'
      },
      {
        label: '$(play) Test Now',
        action: 'test',
        description: 'Run this tool immediately and see results'
      }
    ];

    const selected = await vscode.window.showQuickPick(actions, {
      placeHolder: `Configure ${tool.displayName}`
    });

    if (!selected) {
      return;
    }

    switch (selected.action) {
      case 'toggle':
        await this.agent.updateToolConfig(tool.toolName, {
          enabled: !tool.enabled
        });
        vscode.window.showInformationMessage(
          `${tool.displayName} ${!tool.enabled ? 'enabled' : 'disabled'}`
        );
        break;

      case 'editPrompt':
        await this.editAnalysisPrompt(tool);
        break;

      case 'editParams':
        await this.editParameters(tool);
        break;

      case 'test':
        await this.testTool(tool);
        break;
    }

    // Show the configuration UI again
    await this.showToolsConfiguration();
  }

  /**
   * Edit the analysis prompt for a tool
   */
  private async editAnalysisPrompt(tool: any): Promise<void> {
    const newPrompt = await vscode.window.showInputBox({
      prompt: 'Enter the analysis prompt for AI',
      value: tool.analysisPrompt,
      placeHolder: 'Analyze this data and create actionable todos...',
      validateInput: (value) => {
        if (!value || value.trim().length === 0) {
          return 'Prompt cannot be empty';
        }
        return null;
      }
    });

    if (newPrompt) {
      await this.agent.updateToolConfig(tool.toolName, {
        analysisPrompt: newPrompt
      });
      vscode.window.showInformationMessage('Analysis prompt updated');
    }
  }

  /**
   * Edit parameters for a tool
   */
  private async editParameters(tool: any): Promise<void> {
    const currentParams = JSON.stringify(tool.parameters || {}, null, 2);

    const newParams = await vscode.window.showInputBox({
      prompt: 'Enter tool parameters as JSON',
      value: currentParams,
      placeHolder: '{"key": "value"}',
      validateInput: (value) => {
        if (!value || value.trim().length === 0) {
          return null; // Empty is OK
        }
        try {
          JSON.parse(value);
          return null;
        } catch {
          return 'Invalid JSON';
        }
      }
    });

    if (newParams !== undefined) {
      const params = newParams.trim() ? JSON.parse(newParams) : {};
      await this.agent.updateToolConfig(tool.toolName, {
        parameters: params
      });
      vscode.window.showInformationMessage('Parameters updated');
    }
  }

  /**
   * Test a tool immediately
   */
  private async testTool(tool: any): Promise<void> {
    vscode.window.showInformationMessage(`Testing ${tool.displayName}...`);

    // Temporarily enable the tool
    const wasEnabled = tool.enabled;
    if (!wasEnabled) {
      await this.agent.updateToolConfig(tool.toolName, { enabled: true });
    }

    // Execute the agent
    const result = await this.agent.execute();

    // Restore original state
    if (!wasEnabled) {
      await this.agent.updateToolConfig(tool.toolName, { enabled: wasEnabled });
    }

    // Show result
    if (result.success) {
      const todosCreated = (result.data as any)?.todosCreated || 0;
      vscode.window.showInformationMessage(
        `Test complete! Created ${todosCreated} todo${todosCreated !== 1 ? 's' : ''}`
      );
    } else {
      vscode.window.showErrorMessage(
        `Test failed: ${result.error}`
      );
    }
  }
}
