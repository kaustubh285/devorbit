# Creating Custom MCP Agents

This guide explains how to create custom agents for the Dev Productivity Hub's MCP Orchestrator.

## Table of Contents
- [What is an Agent?](#what-is-an-agent)
- [Agent Lifecycle](#agent-lifecycle)
- [Creating Your First Agent](#creating-your-first-agent)
- [AI-Enhanced Agents](#ai-enhanced-agents)
- [Best Practices](#best-practices)
- [Examples](#examples)

## What is an Agent?

An **agent** is a background task that:
- Runs periodically at a specified interval
- Fetches data from external sources (APIs, databases, etc.)
- Optionally uses AI to process the data
- Creates todos, notifications, or other actions

Think of agents as automated assistants that monitor things for you.

## Agent Lifecycle

Every agent goes through these phases:

```
Register → Initialize → Execute (periodic) → Shutdown
```

1. **Register**: Agent is added to the orchestrator
2. **Initialize**: One-time setup (connect to APIs, load config)
3. **Execute**: Runs periodically based on `updateInterval`
4. **Shutdown**: Cleanup when agent stops or extension deactivates

## Creating Your First Agent

### Step 1: Implement the IMCPAgent Interface

```typescript
import { IMCPAgent, AgentResult, AgentState } from '../types/mcp.types';

export class MyCustomAgent implements IMCPAgent {
  // Unique identifier for your agent
  readonly id = 'my-custom-agent';
  
  // Human-readable name
  readonly name = 'My Custom Agent';
  
  // How often to run (in milliseconds)
  // 5 minutes = 5 * 60 * 1000
  readonly updateInterval = 5 * 60 * 1000;
  
  // Current state (managed by orchestrator)
  state: AgentState = 'stopped';

  /**
   * Initialize - Called once when agent is registered
   * Use this for:
   * - Loading configuration
   * - Connecting to APIs
   * - Validating credentials
   */
  async initialize(): Promise<void> {
    console.log('MyCustomAgent initialized');
    // Your initialization code here
  }

  /**
   * Execute - Called periodically based on updateInterval
   * This is where your main logic goes
   */
  async execute(): Promise<AgentResult> {
    try {
      // 1. Fetch data from your source
      const data = await this.fetchData();
      
      // 2. Process the data (optional: use AI)
      await this.processData(data);
      
      // 3. Return success
      return {
        success: true,
        data,
        timestamp: new Date()
      };
    } catch (error) {
      // Return failure with error message
      return {
        success: false,
        error: error instanceof Error ? error.message : String(error),
        timestamp: new Date()
      };
    }
  }

  /**
   * Shutdown - Called when agent stops
   * Use this for cleanup:
   * - Closing connections
   * - Saving state
   * - Releasing resources
   */
  async shutdown(): Promise<void> {
    console.log('MyCustomAgent shutdown');
    // Your cleanup code here
  }

  private async fetchData(): Promise<any> {
    // Your data fetching logic
    return {};
  }

  private async processData(data: any): Promise<void> {
    // Your data processing logic
  }
}
```

### Step 2: Register Your Agent

In `src/extension.ts`:

```typescript
import { MCPOrchestrator } from './orchestrator/MCPOrchestrator';
import { MyCustomAgent } from './agents/MyCustomAgent';

export function activate(context: vscode.ExtensionContext) {
  // Create output channel for logging
  const outputChannel = vscode.window.createOutputChannel('Dev Hub MCP');
  
  // Create orchestrator
  const orchestrator = new MCPOrchestrator(outputChannel);
  
  // Register your agent
  const myAgent = new MyCustomAgent();
  await orchestrator.registerAgent(myAgent);
  
  // Start the agent
  await orchestrator.startAgent('my-custom-agent');
  
  // Or start all agents at once
  // await orchestrator.startAll();
}
```

## AI-Enhanced Agents

The real power comes from using AI to process agent data intelligently.

### Using the AI Service

```typescript
import { IAIService, TodoGenerationRequest } from '../services/AIService';
import { ITodoManager } from '../types/todo.types';

export class AIEnhancedAgent implements IMCPAgent {
  readonly id = 'ai-enhanced-agent';
  readonly name = 'AI Enhanced Agent';
  readonly updateInterval = 10 * 60 * 1000; // 10 minutes
  state: AgentState = 'stopped';

  constructor(
    private readonly aiService: IAIService,
    private readonly todoManager: ITodoManager
  ) {}

  async initialize(): Promise<void> {
    // Check if AI is available
    const available = await this.aiService.isAvailable();
    if (!available) {
      console.warn('AI not available, will use fallback logic');
    }
  }

  async execute(): Promise<AgentResult> {
    try {
      // 1. Fetch data from your source
      const data = await this.fetchDataFromAPI();
      
      // 2. Use AI to generate intelligent todos
      const request: TodoGenerationRequest = {
        source: 'my-api',
        data: data,
        context: 'These are items that need developer attention'
      };
      
      const generatedTodos = await this.aiService.generateTodos(request);
      
      // 3. Create todos in the system
      for (const todo of generatedTodos) {
        await this.todoManager.addTodo(
          todo.title,
          todo.description
        );
        
        // You can also add subtasks, tags, etc.
        // (This would require extending the TodoManager)
      }
      
      return {
        success: true,
        data: { todosCreated: generatedTodos.length },
        timestamp: new Date()
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : String(error),
        timestamp: new Date()
      };
    }
  }

  async shutdown(): Promise<void> {
    // Cleanup
  }

  private async fetchDataFromAPI(): Promise<any> {
    // Your API call here
    return [];
  }
}
```

### What the AI Does

When you call `aiService.generateTodos()`, it:

1. **Analyzes your data** using Copilot/GPT-4
2. **Generates actionable todos** with:
   - Clear, concise titles
   - Detailed descriptions
   - Specific sub-tasks (2-4 steps)
   - Helpful notes and suggestions
   - Appropriate priority levels
   - Relevant tags

3. **Falls back gracefully** if AI is unavailable

### Example AI Output

Input (Sentry error):
```json
{
  "title": "TypeError: Cannot read property 'map' of undefined",
  "file": "src/components/UserList.tsx",
  "count": 47
}
```

AI-Generated Todo:
```json
{
  "title": "Fix TypeError in UserList component",
  "description": "The UserList component is throwing a TypeError when trying to map over undefined data, affecting 47 users",
  "subtasks": [
    "Add null check before mapping users array",
    "Add loading state while data is fetching",
    "Add error boundary to handle failures gracefully",
    "Write unit test to prevent regression"
  ],
  "notes": "This is likely happening when the API call fails or returns null. Consider adding proper error handling and loading states.",
  "priority": "high",
  "tags": ["bug", "frontend", "sentry"]
}
```

Much better than: "Fix error: TypeError"!

## Best Practices

### 1. Handle Errors Gracefully

```typescript
async execute(): Promise<AgentResult> {
  try {
    const data = await this.fetchData();
    return { success: true, data, timestamp: new Date() };
  } catch (error) {
    // Always return AgentResult, never throw
    return {
      success: false,
      error: error instanceof Error ? error.message : String(error),
      timestamp: new Date()
    };
  }
}
```

### 2. Use Appropriate Intervals

```typescript
// Too frequent - will spam and waste resources
readonly updateInterval = 30 * 1000; // 30 seconds ❌

// Good - reasonable for most APIs
readonly updateInterval = 5 * 60 * 1000; // 5 minutes ✅

// For less urgent data
readonly updateInterval = 30 * 60 * 1000; // 30 minutes ✅
```

### 3. Respect API Rate Limits

```typescript
private async fetchData(): Promise<any> {
  // Check rate limit before making request
  if (this.isRateLimited()) {
    throw new Error('Rate limit exceeded, will retry later');
  }
  
  const response = await fetch('https://api.example.com/data');
  
  // Update rate limit info from headers
  this.updateRateLimitInfo(response.headers);
  
  return response.json();
}
```

### 4. Store Configuration

```typescript
constructor(
  private readonly storageService: IStorageService
) {}

async initialize(): Promise<void> {
  // Load API key from storage
  const config = await this.storageService.get<{ apiKey: string }>(
    'myagent.config',
    'global'
  );
  
  if (!config?.apiKey) {
    throw new Error('API key not configured');
  }
  
  this.apiKey = config.apiKey;
}
```

### 5. Log Important Events

```typescript
async execute(): Promise<AgentResult> {
  console.log(`[${this.name}] Starting execution`);
  
  const data = await this.fetchData();
  console.log(`[${this.name}] Fetched ${data.length} items`);
  
  // Process data...
  
  console.log(`[${this.name}] Execution complete`);
  return { success: true, data, timestamp: new Date() };
}
```

## Examples

### Example 1: Simple API Polling Agent

```typescript
export class WeatherAgent implements IMCPAgent {
  readonly id = 'weather-agent';
  readonly name = 'Weather Monitor';
  readonly updateInterval = 60 * 60 * 1000; // 1 hour
  state: AgentState = 'stopped';

  async initialize(): Promise<void> {
    console.log('Weather agent initialized');
  }

  async execute(): Promise<AgentResult> {
    try {
      const response = await fetch('https://api.weather.com/current');
      const weather = await response.json();
      
      // Show notification if severe weather
      if (weather.severity === 'high') {
        vscode.window.showWarningMessage(
          `Severe weather alert: ${weather.description}`
        );
      }
      
      return { success: true, data: weather, timestamp: new Date() };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : String(error),
        timestamp: new Date()
      };
    }
  }

  async shutdown(): Promise<void> {
    console.log('Weather agent shutdown');
  }
}
```

### Example 2: Database Monitor Agent

```typescript
export class DatabaseAgent implements IMCPAgent {
  readonly id = 'database-agent';
  readonly name = 'Database Monitor';
  readonly updateInterval = 15 * 60 * 1000; // 15 minutes
  state: AgentState = 'stopped';
  
  private connection: any;

  async initialize(): Promise<void> {
    // Connect to database
    this.connection = await connectToDatabase();
  }

  async execute(): Promise<AgentResult> {
    try {
      // Check for long-running queries
      const slowQueries = await this.connection.query(
        'SELECT * FROM pg_stat_activity WHERE state = \'active\' AND query_start < NOW() - INTERVAL \'5 minutes\''
      );
      
      if (slowQueries.length > 0) {
        vscode.window.showWarningMessage(
          `${slowQueries.length} slow queries detected`
        );
      }
      
      return {
        success: true,
        data: { slowQueries: slowQueries.length },
        timestamp: new Date()
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : String(error),
        timestamp: new Date()
      };
    }
  }

  async shutdown(): Promise<void> {
    // Close database connection
    if (this.connection) {
      await this.connection.close();
    }
  }
}
```

## Troubleshooting

### Agent Not Running

Check the MCP output channel:
1. Open Command Palette (`Cmd+Shift+P`)
2. Type "Output: Show Output Channels"
3. Select "Dev Hub MCP"
4. Look for error messages

### Agent Disabled After Failures

The orchestrator automatically disables agents after 3 consecutive failures. To re-enable:

```typescript
// Stop and restart the agent
await orchestrator.stopAgent('my-agent-id');
await orchestrator.startAgent('my-agent-id');
```

### AI Not Available

If `aiService.isAvailable()` returns false:
- Ensure GitHub Copilot is installed and activated
- Check that you're signed in to Copilot
- The agent will automatically fall back to basic logic

## Next Steps

- Check out the built-in agents: `SentryAgent` and `GitHubAgent`
- Read the [MCP Orchestrator API docs](./MCP_ORCHESTRATOR.md)
- Join our community to share your custom agents!
