import * as vscode from 'vscode';
import { MCPOrchestrator } from '../orchestrator/MCPOrchestrator';
import { IMCPAgent } from '../types/mcp.types';

/**
 * MCP Agent Manager
 * Manages MCP agents and provides UI for controlling them
 */
export class MCPAgentManager {
  private statusBarItem: vscode.StatusBarItem;

  constructor(
    private readonly orchestrator: MCPOrchestrator,
    private readonly context: vscode.ExtensionContext
  ) {
    // Create status bar item
    this.statusBarItem = vscode.window.createStatusBarItem(
      'devhub.mcp.status',
      vscode.StatusBarAlignment.Right,
      100
    );
    this.statusBarItem.command = 'devProductivityHub.showAgentStatus';
    this.context.subscriptions.push(this.statusBarItem);
    
    this.updateStatusBar();
  }

  /**
   * Show agent status quick pick
   */
  async showAgentStatus(): Promise<void> {
    const agents = this.orchestrator.getAgents();
    
    if (agents.length === 0) {
      vscode.window.showInformationMessage('No MCP agents registered');
      return;
    }

    const items = agents.map(agent => ({
      label: agent.name,
      description: `${agent.state} • Updates every ${agent.updateInterval / 60000}min`,
      detail: `ID: ${agent.id}`,
      agent
    }));

    const selected = await vscode.window.showQuickPick(items, {
      placeHolder: 'Select an agent to manage',
      matchOnDescription: true,
      matchOnDetail: true
    });

    if (selected) {
      await this.showAgentActions(selected.agent);
    }
  }

  /**
   * Show actions for a specific agent
   */
  private async showAgentActions(agent: IMCPAgent): Promise<void> {
    const isRunning = agent.state === 'running';
    
    const actions = [
      {
        label: isRunning ? '$(debug-pause) Stop Agent' : '$(play) Start Agent',
        action: 'toggle'
      },
      {
        label: '$(debug-restart) Trigger Now',
        action: 'trigger',
        description: 'Run the agent immediately'
      },
      {
        label: '$(gear) Configure',
        action: 'configure',
        description: 'Open agent settings'
      }
    ];

    const selected = await vscode.window.showQuickPick(actions, {
      placeHolder: `Manage ${agent.name}`
    });

    if (!selected) {
      return;
    }

    switch (selected.action) {
      case 'toggle':
        if (isRunning) {
          await this.orchestrator.stopAgent(agent.id);
          vscode.window.showInformationMessage(`${agent.name} stopped`);
        } else {
          await this.orchestrator.startAgent(agent.id);
          vscode.window.showInformationMessage(`${agent.name} started`);
        }
        this.updateStatusBar();
        break;
        
      case 'trigger':
        vscode.window.showInformationMessage(`Triggering ${agent.name}...`);
        // Trigger by stopping and starting (forces immediate execution)
        if (isRunning) {
          await this.orchestrator.stopAgent(agent.id);
        }
        await this.orchestrator.startAgent(agent.id);
        break;
        
      case 'configure':
        vscode.commands.executeCommand(
          'workbench.action.openSettings',
          `devProductivityHub.mcp.${agent.id.replace('-mcp-agent', '')}`
        );
        break;
    }
  }

  /**
   * Enable a specific agent
   */
  async enableAgent(agentId?: string): Promise<void> {
    if (!agentId) {
      // Show picker
      const agents = this.orchestrator.getAgents();
      const items = agents
        .filter(a => a.state !== 'running')
        .map(agent => ({
          label: agent.name,
          description: agent.id,
          agent
        }));

      if (items.length === 0) {
        vscode.window.showInformationMessage('All agents are already running');
        return;
      }

      const selected = await vscode.window.showQuickPick(items, {
        placeHolder: 'Select an agent to enable'
      });

      if (!selected) {
        return;
      }

      agentId = selected.agent.id;
    }

    await this.orchestrator.startAgent(agentId);
    this.updateStatusBar();
    
    const agent = this.orchestrator.getAgent(agentId);
    vscode.window.showInformationMessage(`${agent?.name} enabled`);
  }

  /**
   * Disable a specific agent
   */
  async disableAgent(agentId?: string): Promise<void> {
    if (!agentId) {
      // Show picker
      const agents = this.orchestrator.getAgents();
      const items = agents
        .filter(a => a.state === 'running')
        .map(agent => ({
          label: agent.name,
          description: agent.id,
          agent
        }));

      if (items.length === 0) {
        vscode.window.showInformationMessage('No agents are currently running');
        return;
      }

      const selected = await vscode.window.showQuickPick(items, {
        placeHolder: 'Select an agent to disable'
      });

      if (!selected) {
        return;
      }

      agentId = selected.agent.id;
    }

    await this.orchestrator.stopAgent(agentId);
    this.updateStatusBar();
    
    const agent = this.orchestrator.getAgent(agentId);
    vscode.window.showInformationMessage(`${agent?.name} disabled`);
  }

  /**
   * Trigger an agent to run immediately
   */
  async triggerAgent(agentId?: string): Promise<void> {
    if (!agentId) {
      // Show picker
      const agents = this.orchestrator.getAgents();
      const items = agents.map(agent => ({
        label: agent.name,
        description: agent.id,
        agent
      }));

      const selected = await vscode.window.showQuickPick(items, {
        placeHolder: 'Select an agent to trigger'
      });

      if (!selected) {
        return;
      }

      agentId = selected.agent.id;
    }

    const agent = this.orchestrator.getAgent(agentId);
    if (!agent) {
      return;
    }

    vscode.window.showInformationMessage(`Triggering ${agent.name}...`);
    
    // Stop and restart to trigger immediate execution
    const wasRunning = agent.state === 'running';
    if (wasRunning) {
      await this.orchestrator.stopAgent(agentId);
    }
    await this.orchestrator.startAgent(agentId);
    
    if (!wasRunning) {
      // If it wasn't running before, stop it after execution
      setTimeout(() => {
        this.orchestrator.stopAgent(agentId);
      }, 5000);
    }
  }

  /**
   * Update the status bar item
   */
  private updateStatusBar(): void {
    const agents = this.orchestrator.getAgents();
    const runningCount = agents.filter(a => a.state === 'running').length;
    const totalCount = agents.length;

    if (totalCount === 0) {
      this.statusBarItem.hide();
      return;
    }

    this.statusBarItem.text = `$(pulse) MCP: ${runningCount}/${totalCount}`;
    this.statusBarItem.tooltip = this.getStatusTooltip(agents);
    this.statusBarItem.show();
  }

  /**
   * Get tooltip text for status bar
   */
  private getStatusTooltip(agents: IMCPAgent[]): string {
    const lines = ['MCP Agents:', ''];
    
    agents.forEach(agent => {
      const icon = agent.state === 'running' ? '●' : '○';
      const state = agent.state === 'running' ? 'Running' : 
                    agent.state === 'error' ? 'Error' : 'Stopped';
      lines.push(`${icon} ${agent.name}: ${state}`);
    });

    lines.push('', 'Click to manage agents');
    return lines.join('\n');
  }

  /**
   * Dispose resources
   */
  dispose(): void {
    this.statusBarItem.dispose();
  }
}
