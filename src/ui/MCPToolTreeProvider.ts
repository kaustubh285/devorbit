import * as vscode from 'vscode';
import { UniversalMCPAgent } from '../agents/UniversalMCPAgent';

/**
 * Tree item for MCP tool view
 */
export class MCPToolTreeItem extends vscode.TreeItem {
  constructor(
    public readonly tool: {
      toolName: string;
      displayName: string;
      enabled: boolean;
    },
    public readonly collapsibleState: vscode.TreeItemCollapsibleState
  ) {
    super(tool.displayName, collapsibleState);
    
    this.id = tool.toolName;
    this.tooltip = `${tool.toolName}\n${tool.enabled ? 'Enabled' : 'Disabled'}`;
    this.description = tool.enabled ? 'Enabled' : 'Disabled';
    this.iconPath = new vscode.ThemeIcon(
      tool.enabled ? 'check' : 'circle-outline'
    );
    this.contextValue = tool.enabled ? 'mcpToolEnabled' : 'mcpToolDisabled';
    
    // Make it clickable to toggle
    this.command = {
      command: 'devProductivityHub.toggleMCPTool',
      title: 'Toggle MCP Tool',
      arguments: [tool.toolName]
    };
    
    // Add accessibility label for screen readers
    this.accessibilityInformation = {
      label: `MCP Tool: ${tool.displayName}. Currently ${tool.enabled ? 'enabled' : 'disabled'}. Click to toggle.`,
      role: 'checkbox'
    };
  }
}

/**
 * Tree Data Provider for MCP Tools
 */
export class MCPToolTreeProvider implements vscode.TreeDataProvider<MCPToolTreeItem> {
  private _onDidChangeTreeData = new vscode.EventEmitter<MCPToolTreeItem | undefined | null | void>();
  readonly onDidChangeTreeData = this._onDidChangeTreeData.event;

  constructor(private agent: UniversalMCPAgent | null = null) {}

  /**
   * Set the agent
   */
  setAgent(agent: UniversalMCPAgent): void {
    this.agent = agent;
    this.refresh();
  }

  /**
   * Refresh the tree view
   */
  refresh(): void {
    this._onDidChangeTreeData.fire();
  }

  /**
   * Get tree item
   */
  getTreeItem(element: MCPToolTreeItem): vscode.TreeItem {
    return element;
  }

  /**
   * Get children (root level tools)
   */
  getChildren(element?: MCPToolTreeItem): Thenable<MCPToolTreeItem[]> {
    if (element) {
      return Promise.resolve([]);
    }

    if (!this.agent) {
      return Promise.resolve([]);
    }

    // Get all tools from the agent
    const tools = this.agent.getToolConfigs();
    
    if (!tools || tools.length === 0) {
      return Promise.resolve([]);
    }

    // Return all tools as root items
    const items = tools
      .filter(tool => tool && typeof tool.enabled !== 'undefined')
      .map(
        tool => new MCPToolTreeItem(
          {
            toolName: tool.toolName,
            displayName: tool.displayName,
            enabled: tool.enabled
          },
          vscode.TreeItemCollapsibleState.None
        )
      );

    return Promise.resolve(items);
  }
}
