import * as vscode from 'vscode';
import { IMCPOrchestrator, IMCPAgent } from '../types/mcp.types';

/**
 * Agent metadata tracked by the orchestrator
 */
interface AgentMetadata {
  agent: IMCPAgent;
  timer?: NodeJS.Timeout;
  consecutiveFailures: number;
  lastExecution?: Date;
  lastError?: string;
}

/**
 * MCP Orchestrator implementation
 * Manages the lifecycle and scheduling of MCP agents
 */
export class MCPOrchestrator implements IMCPOrchestrator {
  private agents: Map<string, AgentMetadata> = new Map();
  private readonly maxConsecutiveFailures = 3;

  constructor(private readonly outputChannel: vscode.OutputChannel) {}

  async registerAgent(agent: IMCPAgent): Promise<void> {
    if (this.agents.has(agent.id)) {
      throw new Error(`Agent with id ${agent.id} is already registered`);
    }

    this.log(`Registering agent: ${agent.name} (${agent.id})`);

    try {
      await agent.initialize();
      
      this.agents.set(agent.id, {
        agent,
        consecutiveFailures: 0
      });

      this.log(`Agent registered successfully: ${agent.name}`);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      this.log(`Failed to register agent ${agent.name}: ${errorMessage}`, 'error');
      throw error;
    }
  }

  async unregisterAgent(agentId: string): Promise<void> {
    const metadata = this.agents.get(agentId);
    
    if (!metadata) {
      throw new Error(`Agent with id ${agentId} not found`);
    }

    this.log(`Unregistering agent: ${metadata.agent.name}`);

    // Stop the agent first
    await this.stopAgent(agentId);

    // Shutdown the agent
    try {
      await metadata.agent.shutdown();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      this.log(`Error during agent shutdown: ${errorMessage}`, 'error');
    }

    this.agents.delete(agentId);
    this.log(`Agent unregistered: ${metadata.agent.name}`);
  }

  async startAgent(agentId: string): Promise<void> {
    const metadata = this.agents.get(agentId);
    
    if (!metadata) {
      throw new Error(`Agent with id ${agentId} not found`);
    }

    if (metadata.timer) {
      this.log(`Agent ${metadata.agent.name} is already running`);
      return;
    }

    this.log(`Starting agent: ${metadata.agent.name}`);

    // Reset failure count when manually starting
    metadata.consecutiveFailures = 0;

    // Execute immediately
    await this.executeAgent(metadata);

    // Schedule periodic execution
    metadata.timer = setInterval(
      () => this.executeAgent(metadata),
      metadata.agent.updateInterval
    );

    this.log(`Agent started: ${metadata.agent.name}`);
  }

  async stopAgent(agentId: string): Promise<void> {
    const metadata = this.agents.get(agentId);
    
    if (!metadata) {
      throw new Error(`Agent with id ${agentId} not found`);
    }

    if (!metadata.timer) {
      this.log(`Agent ${metadata.agent.name} is not running`);
      return;
    }

    this.log(`Stopping agent: ${metadata.agent.name}`);

    clearInterval(metadata.timer);
    metadata.timer = undefined;

    this.log(`Agent stopped: ${metadata.agent.name}`);
  }

  getAgents(): IMCPAgent[] {
    return Array.from(this.agents.values()).map(m => m.agent);
  }

  getAgent(agentId: string): IMCPAgent | undefined {
    return this.agents.get(agentId)?.agent;
  }

  async startAll(): Promise<void> {
    this.log('Starting all agents');
    
    const promises = Array.from(this.agents.keys()).map(id => 
      this.startAgent(id).catch(error => {
        const errorMessage = error instanceof Error ? error.message : String(error);
        this.log(`Failed to start agent ${id}: ${errorMessage}`, 'error');
      })
    );

    await Promise.all(promises);
    this.log('All agents started');
  }

  async stopAll(): Promise<void> {
    this.log('Stopping all agents');
    
    const promises = Array.from(this.agents.keys()).map(id => 
      this.stopAgent(id).catch(error => {
        const errorMessage = error instanceof Error ? error.message : String(error);
        this.log(`Failed to stop agent ${id}: ${errorMessage}`, 'error');
      })
    );

    await Promise.all(promises);
    this.log('All agents stopped');
  }

  /**
   * Execute an agent with error handling and retry logic
   */
  private async executeAgent(metadata: AgentMetadata): Promise<void> {
    const agent = metadata.agent;
    
    try {
      this.log(`Executing agent: ${agent.name}`);
      
      const result = await agent.execute();
      metadata.lastExecution = new Date();

      if (result.success) {
        // Reset failure count on success
        metadata.consecutiveFailures = 0;
        metadata.lastError = undefined;
        this.log(`Agent execution successful: ${agent.name}`);
      } else {
        // Handle execution failure
        metadata.consecutiveFailures++;
        metadata.lastError = result.error || 'Unknown error';
        this.log(
          `Agent execution failed: ${agent.name} - ${result.error}`,
          'error'
        );

        await this.handleAgentFailure(metadata);
      }
    } catch (error) {
      // Handle unexpected errors
      metadata.consecutiveFailures++;
      const errorMessage = error instanceof Error ? error.message : String(error);
      metadata.lastError = errorMessage;
      
      this.log(
        `Agent execution error: ${agent.name} - ${errorMessage}`,
        'error'
      );

      await this.handleAgentFailure(metadata);
    }
  }

  /**
   * Handle agent failure with retry logic
   */
  private async handleAgentFailure(metadata: AgentMetadata): Promise<void> {
    const agent = metadata.agent;

    if (metadata.consecutiveFailures >= this.maxConsecutiveFailures) {
      this.log(
        `Agent ${agent.name} has failed ${metadata.consecutiveFailures} times. Disabling agent.`,
        'error'
      );

      // Stop the agent
      await this.stopAgent(agent.id);

      // Notify user
      vscode.window.showErrorMessage(
        `MCP Agent "${agent.name}" has been disabled after ${this.maxConsecutiveFailures} consecutive failures. Last error: ${metadata.lastError}`,
        'View Logs'
      ).then(action => {
        if (action === 'View Logs') {
          this.outputChannel.show();
        }
      });
    } else {
      // Calculate exponential backoff delay
      const backoffDelay = Math.pow(2, metadata.consecutiveFailures) * 1000;
      
      this.log(
        `Agent ${agent.name} will retry in ${backoffDelay}ms (attempt ${metadata.consecutiveFailures}/${this.maxConsecutiveFailures})`
      );
    }
  }

  /**
   * Log a message to the output channel
   */
  private log(message: string, level: 'info' | 'error' = 'info'): void {
    const timestamp = new Date().toISOString();
    const prefix = level === 'error' ? '[ERROR]' : '[INFO]';
    this.outputChannel.appendLine(`${timestamp} ${prefix} ${message}`);
  }

  /**
   * Dispose all agents and clean up resources
   */
  async dispose(): Promise<void> {
    await this.stopAll();
    
    const promises = Array.from(this.agents.keys()).map(id => 
      this.unregisterAgent(id).catch(error => {
        const errorMessage = error instanceof Error ? error.message : String(error);
        this.log(`Failed to unregister agent ${id}: ${errorMessage}`, 'error');
      })
    );

    await Promise.all(promises);
    this.agents.clear();
  }
}
