/**
 * Agent state
 */
export type AgentState = 'stopped' | 'running' | 'error';

/**
 * Agent result interface
 * Represents the result of an agent execution
 */
export interface AgentResult {
  /** Whether the execution was successful */
  success: boolean;
  
  /** Optional data returned by the agent */
  data?: any;
  
  /** Optional error message if execution failed */
  error?: string;
  
  /** Timestamp of execution */
  timestamp: Date;
}

/**
 * MCP Agent interface
 * Represents an agent that can be orchestrated by the MCP Orchestrator
 */
export interface IMCPAgent {
  /** Unique identifier for the agent */
  readonly id: string;
  
  /** Human-readable name for the agent */
  readonly name: string;
  
  /** Update interval in milliseconds */
  readonly updateInterval: number;
  
  /** Current state of the agent */
  readonly state: AgentState;
  
  /**
   * Initialize the agent
   * Called when the agent is registered
   */
  initialize(): Promise<void>;
  
  /**
   * Execute the agent's main task
   * Called periodically based on updateInterval
   */
  execute(): Promise<AgentResult>;
  
  /**
   * Shutdown the agent
   * Called when the agent is stopped or extension is deactivated
   */
  shutdown(): Promise<void>;
}

/**
 * MCP Orchestrator interface
 * Manages the lifecycle and scheduling of MCP agents
 */
export interface IMCPOrchestrator {
  /**
   * Register an agent with the orchestrator
   * @param agent Agent to register
   */
  registerAgent(agent: IMCPAgent): Promise<void>;
  
  /**
   * Unregister an agent from the orchestrator
   * @param agentId ID of the agent to unregister
   */
  unregisterAgent(agentId: string): Promise<void>;
  
  /**
   * Start an agent
   * @param agentId ID of the agent to start
   */
  startAgent(agentId: string): Promise<void>;
  
  /**
   * Stop an agent
   * @param agentId ID of the agent to stop
   */
  stopAgent(agentId: string): Promise<void>;
  
  /**
   * Get all registered agents
   * @returns Array of registered agents
   */
  getAgents(): IMCPAgent[];
  
  /**
   * Get an agent by ID
   * @param agentId ID of the agent
   * @returns The agent or undefined if not found
   */
  getAgent(agentId: string): IMCPAgent | undefined;
  
  /**
   * Start all registered agents
   */
  startAll(): Promise<void>;
  
  /**
   * Stop all registered agents
   */
  stopAll(): Promise<void>;
}
