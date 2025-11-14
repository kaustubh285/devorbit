# Design Document: DevOrbit Extension

## Project Branding

**Project Name:** DevOrbit  
**Tagline:** Everything you need, revolving around your development workflow  
**Theme:** Space/Satellite  
**Visual Identity:**
- Icon: Satellite with orbit rings, solar panels, and antenna (🛰️)
- Color Palette:
  - Primary Blue: `#4a9eff` (technology, trust)
  - Purple: `#7c3aed` (creativity, focus)
  - Orange: `#f59e0b` (energy, notifications)
  - Deep Space: `#0a0e27` (background)
- Metaphor: Productivity tools orbiting around the developer's workflow

## Overview

DevOrbit (formerly Dev Productivity Hub) is a VS Code extension that provides an integrated productivity suite for software engineers. The extension architecture follows VS Code's extension API patterns and integrates with external services via the Model Context Protocol (MCP). The design emphasizes modularity, allowing features to be independently enabled/disabled, and focuses on a clean, non-intrusive user experience. The space/satellite theme represents how all essential tools revolve around the developer, keeping everything in perfect orbit.

## Architecture

### High-Level Architecture

```mermaid
graph TB
    subgraph "VS Code Extension Host"
        ExtensionMain[Extension Main]
        ExtensionMain --> TodoManager[Todo Manager]
        ExtensionMain --> SnippetManager[Snippet Manager]
        ExtensionMain --> FocusManager[Focus Mode Manager]
        ExtensionMain --> ContextManager[Context Switcher Manager]
        ExtensionMain --> NotificationManager[Notification Manager]
        ExtensionMain --> MCPOrchestrator[MCP Orchestrator]
        
        MCPOrchestrator --> SentryAgent[Sentry MCP Agent]
        MCPOrchestrator --> GitHubAgent[GitHub MCP Agent]
        
        TodoManager --> StorageService[Storage Service]
        SnippetManager --> StorageService
        ContextManager --> StorageService
        FocusManager --> StorageService
        
        NotificationManager --> UIService[UI Service]
        TodoManager --> UIService
        SnippetManager --> UIService
        FocusManager --> UIService
        ContextManager --> UIService
    end
    
    subgraph "VS Code API"
        UIService --> WebviewAPI[Webview API]
        UIService --> StatusBarAPI[Status Bar API]
        UIService --> TreeViewAPI[Tree View API]
        StorageService --> WorkspaceState[Workspace State]
        StorageService --> GlobalState[Global State]
    end
    
    subgraph "External Services"
        SentryAgent -.->|MCP| SentryAPI[Sentry API]
        GitHubAgent -.->|MCP| GitHubAPI[GitHub API]
    end
```

### Technology Stack

- **Language**: TypeScript
- **Framework**: VS Code Extension API (v1.85+)
- **UI Components**: Webview API with React for complex panels
- **State Management**: VS Code's built-in storage APIs
- **MCP Integration**: Model Context Protocol SDK
- **Build Tool**: esbuild for bundling
- **Testing**: Jest for unit tests, VS Code Extension Test Runner for integration tests

### Extension Activation

The extension activates on VS Code startup (`*` activation event) to ensure background monitoring services are always running. Individual features can be lazy-loaded to minimize initial performance impact.

## Components and Interfaces

### 1. Extension Main (`extension.ts`)

**Responsibility**: Entry point for the extension, coordinates initialization of all managers and services.

**Key Methods**:
- `activate(context: vscode.ExtensionContext): Promise<void>` - Initializes all services and registers commands
- `deactivate(): Promise<void>` - Cleanup and shutdown of background services

**Dependencies**: All manager classes, configuration service

### 2. Todo Manager

**Responsibility**: Manages todo list functionality including CRUD operations and persistence.

**Interface**:
```typescript
interface ITodoManager {
  getTodos(): Promise<TodoItem[]>;
  addTodo(title: string, description?: string): Promise<TodoItem>;
  updateTodo(id: string, updates: Partial<TodoItem>): Promise<TodoItem>;
  deleteTodo(id: string): Promise<void>;
  toggleComplete(id: string): Promise<TodoItem>;
}

interface TodoItem {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  createdAt: Date;
  updatedAt: Date;
  tags?: string[];
  priority?: 'low' | 'medium' | 'high';
}
```

**UI Component**: Custom TreeView provider for sidebar panel with inline editing capabilities.

### 3. Snippet Manager

**Responsibility**: Manages code snippets and shortcuts in a horizontal toolbar.

**Interface**:
```typescript
interface ISnippetManager {
  getSnippets(): Promise<Snippet[]>;
  addSnippet(snippet: Snippet): Promise<void>;
  updateSnippet(id: string, updates: Partial<Snippet>): Promise<void>;
  deleteSnippet(id: string): Promise<void>;
  insertSnippet(id: string): Promise<void>;
}

interface Snippet {
  id: string;
  label: string;
  content: string;
  language?: string;
  icon?: string;
  shortcut?: string;
}

interface Shortcut {
  id: string;
  label: string;
  command: string;
  args?: any[];
  icon?: string;
}
```

**UI Component**: Webview panel positioned at the top of the editor area, using a horizontal scrollable layout with icon buttons.

### 4. Focus Mode Manager

**Responsibility**: Implements Pomodoro-style focus sessions with UI modifications.

**Interface**:
```typescript
interface IFocusManager {
  startFocusSession(duration: number): Promise<void>;
  pauseFocusSession(): Promise<void>;
  stopFocusSession(): Promise<void>;
  getFocusStats(): Promise<FocusStats>;
}

interface FocusSession {
  id: string;
  startTime: Date;
  duration: number; // in minutes
  remainingTime: number;
  isPaused: boolean;
  isActive: boolean;
}

interface FocusStats {
  totalSessions: number;
  totalFocusTime: number; // in minutes
  averageSessionLength: number;
  sessionsToday: number;
}
```

**UI Modifications**:
- Dim sidebar panels (reduce opacity to 0.3)
- Hide status bar items except timer
- Disable notifications (queue for later)
- Show timer in status bar with prominent styling

### 5. Context Switcher Manager

**Responsibility**: Tracks and groups related files, branches, and tasks for quick context switching.

**Interface**:
```typescript
interface IContextManager {
  getContexts(): Promise<WorkContext[]>;
  createContext(name: string, resources: ContextResources): Promise<WorkContext>;
  switchToContext(id: string): Promise<void>;
  updateContext(id: string, updates: Partial<WorkContext>): Promise<void>;
  deleteContext(id: string): Promise<void>;
}

interface WorkContext {
  id: string;
  name: string;
  files: string[]; // file paths
  branch?: string;
  todos: string[]; // todo IDs
  lastAccessed: Date;
  autoDetected: boolean;
}

interface ContextResources {
  files?: string[];
  branch?: string;
  todos?: string[];
}
```

**Context Detection Algorithm**:
1. Monitor file access patterns
2. Group files by common path prefixes
3. Associate with current Git branch
4. Link to todos containing matching keywords
5. Create auto-detected contexts after 3+ related file accesses

### 6. MCP Orchestrator

**Responsibility**: Manages MCP agent lifecycle, scheduling, and communication.

**Interface**:
```typescript
interface IMCPOrchestrator {
  registerAgent(agent: IMCPAgent): void;
  startAgent(agentId: string): Promise<void>;
  stopAgent(agentId: string): Promise<void>;
  scheduleAgentTask(agentId: string, interval: number): void;
}

interface IMCPAgent {
  id: string;
  name: string;
  initialize(config: any): Promise<void>;
  execute(): Promise<AgentResult>;
  shutdown(): Promise<void>;
}

interface AgentResult {
  success: boolean;
  data?: any;
  notifications?: Notification[];
  error?: Error;
}
```

### 7. Sentry MCP Agent

**Responsibility**: Monitors Sentry for errors and generates intelligent summaries.

**Configuration**:
```typescript
interface SentryConfig {
  apiToken: string;
  organizationSlug: string;
  projectSlugs: string[];
  updateInterval: number; // in minutes, default 60
  errorThreshold: number; // minimum errors to trigger notification
}
```

**Monitoring Logic**:
1. Query Sentry API for errors in the last interval period
2. Group errors by type and frequency
3. Identify new error types not seen in previous interval
4. Calculate error rate trends
5. Generate summary with priority based on:
   - New error types (high priority)
   - Significant increase in error rate (high priority)
   - Ongoing errors (low priority)

### 8. GitHub MCP Agent

**Responsibility**: Monitors GitHub repository activity and filters relevant events.

**Configuration**:
```typescript
interface GitHubConfig {
  token: string;
  repositories: string[]; // format: "owner/repo"
  updateInterval: number; // in minutes, default 30
  eventTypes: GitHubEventType[];
  filterByUser: boolean; // only show events relevant to authenticated user
}

enum GitHubEventType {
  PullRequest = 'pull_request',
  Issue = 'issue',
  Release = 'release',
  Mention = 'mention',
  Review = 'review',
  Commit = 'commit'
}
```

**Filtering Logic**:
1. Fetch events from GitHub API for configured repositories
2. Filter by event types specified in configuration
3. If `filterByUser` is true, only include:
   - Events where user is mentioned
   - PRs assigned to user or requesting user's review
   - Issues assigned to user
   - Comments on user's PRs/issues
4. Deduplicate events seen in previous intervals
5. Generate notifications with links to GitHub resources

### 9. Notification Manager

**Responsibility**: Manages notification display, prioritization, and history.

**Interface**:
```typescript
interface INotificationManager {
  sendNotification(notification: Notification): Promise<void>;
  getNotificationHistory(): Promise<Notification[]>;
  dismissNotification(id: string): Promise<void>;
  clearHistory(): Promise<void>;
}

interface Notification {
  id: string;
  title: string;
  message: string;
  priority: 'low' | 'medium' | 'high';
  source: string; // e.g., 'sentry', 'github', 'focus'
  timestamp: Date;
  actions?: NotificationAction[];
  link?: string;
}

interface NotificationAction {
  label: string;
  command: string;
  args?: any[];
}
```

**Priority Handling**:
- **High**: Show immediately using `vscode.window.showInformationMessage`
- **Medium**: Batch and show every 15 minutes
- **Low**: Batch and show every hour or on user request

**Notification History**: Stored in global state, accessible via dedicated panel.

### 10. Storage Service

**Responsibility**: Abstracts VS Code storage APIs and provides consistent data access.

**Interface**:
```typescript
interface IStorageService {
  get<T>(key: string, scope: 'workspace' | 'global'): Promise<T | undefined>;
  set<T>(key: string, value: T, scope: 'workspace' | 'global'): Promise<void>;
  delete(key: string, scope: 'workspace' | 'global'): Promise<void>;
  keys(scope: 'workspace' | 'global'): Promise<string[]>;
}
```

**Storage Keys**:
- `devhub.todos` - Todo items (workspace)
- `devhub.snippets` - User snippets (global)
- `devhub.contexts` - Work contexts (workspace)
- `devhub.focusStats` - Focus session statistics (global)
- `devhub.notificationHistory` - Notification history (global)

### 11. UI Service

**Responsibility**: Provides unified interface for creating and managing UI components.

**Interface**:
```typescript
interface IUIService {
  createWebview(viewId: string, title: string, content: string): vscode.WebviewPanel;
  createTreeView<T>(viewId: string, provider: vscode.TreeDataProvider<T>): vscode.TreeView<T>;
  createStatusBarItem(id: string, alignment: vscode.StatusBarAlignment): vscode.StatusBarItem;
  showNotification(message: string, type: 'info' | 'warning' | 'error'): void;
}
```

## Data Models

### Storage Schema

**Todos Collection** (`devhub.todos`):
```json
{
  "todos": [
    {
      "id": "uuid",
      "title": "string",
      "description": "string",
      "completed": false,
      "createdAt": "ISO8601",
      "updatedAt": "ISO8601",
      "tags": ["string"],
      "priority": "low|medium|high"
    }
  ]
}
```

**Snippets Collection** (`devhub.snippets`):
```json
{
  "snippets": [
    {
      "id": "uuid",
      "label": "string",
      "content": "string",
      "language": "string",
      "icon": "string",
      "shortcut": "string"
    }
  ],
  "shortcuts": [
    {
      "id": "uuid",
      "label": "string",
      "command": "string",
      "args": [],
      "icon": "string"
    }
  ]
}
```

**Contexts Collection** (`devhub.contexts`):
```json
{
  "contexts": [
    {
      "id": "uuid",
      "name": "string",
      "files": ["string"],
      "branch": "string",
      "todos": ["uuid"],
      "lastAccessed": "ISO8601",
      "autoDetected": true
    }
  ]
}
```

## Error Handling

### Error Categories

1. **Configuration Errors**: Invalid API tokens, missing required settings
   - Strategy: Show error notification with link to settings
   - Fallback: Disable affected feature until configuration is fixed

2. **Network Errors**: Failed API calls to Sentry/GitHub
   - Strategy: Retry with exponential backoff (max 3 attempts)
   - Fallback: Log error and skip current update cycle

3. **Storage Errors**: Failed to read/write extension state
   - Strategy: Log error and attempt to use in-memory fallback
   - Fallback: Show warning that data may not persist

4. **MCP Agent Errors**: Agent crashes or returns invalid data
   - Strategy: Restart agent, log error details
   - Fallback: Disable agent after 3 consecutive failures

### Error Logging

- Use VS Code's output channel for extension logs
- Create dedicated channel: "Dev Productivity Hub"
- Log levels: ERROR, WARN, INFO, DEBUG
- Include timestamps and context in all log entries

### User-Facing Error Messages

- Keep messages concise and actionable
- Provide "Learn More" links to documentation
- Offer quick fixes where possible (e.g., "Open Settings" button)

## Testing Strategy

### Unit Tests

**Coverage Target**: 80% of business logic

**Key Areas**:
- Todo CRUD operations
- Snippet insertion logic
- Context detection algorithm
- Notification prioritization
- Storage service operations
- MCP agent data processing

**Tools**: Jest with TypeScript support

### Integration Tests

**Scenarios**:
1. Extension activation and deactivation
2. Todo panel interaction (add, edit, delete, complete)
3. Snippet bar rendering and snippet insertion
4. Focus mode activation and UI changes
5. Context switching with file opening and branch checkout
6. MCP agent scheduling and notification generation
7. Configuration changes and feature enable/disable

**Tools**: VS Code Extension Test Runner (@vscode/test-electron)

### Manual Testing Checklist

- [ ] Visual design of all UI components
- [ ] Webview responsiveness and styling
- [ ] Keyboard shortcuts and accessibility
- [ ] Performance with large datasets (100+ todos, 50+ snippets)
- [ ] MCP integration with real Sentry and GitHub accounts
- [ ] Multi-workspace behavior
- [ ] Extension updates and migration

### Performance Considerations

- Lazy-load webview content to reduce activation time
- Debounce file system watchers (500ms)
- Limit notification history to 100 most recent items
- Cache MCP agent results for 5 minutes to reduce API calls
- Use virtual scrolling for large todo lists

## UI/UX Design

### Color Scheme

Follow VS Code's theme colors for consistency:
- Primary: `editor.foreground`
- Secondary: `editor.background`
- Accent: `button.background`
- Success: `testing.iconPassed`
- Warning: `testing.iconQueued`
- Error: `testing.iconFailed`

### Todo Panel Design

- Location: Activity bar icon + sidebar panel
- Layout: Vertical list with inline editing
- Features:
  - Add button at top
  - Filter by status (all/active/completed)
  - Sort by priority or date
  - Drag-and-drop reordering
  - Checkbox for completion
  - Inline edit on click
  - Delete button on hover

### Snippet Bar Design

- Location: Custom webview at top of editor area
- Layout: Horizontal scrollable bar
- Features:
  - Icon + label for each item
  - Tooltip on hover showing content preview
  - Right-click context menu for edit/delete
  - "+" button to add new snippet
  - Collapsible to save space

### Focus Mode UI

- Timer display: Status bar item with countdown
- Visual changes: Smooth opacity transitions (300ms)
- Break notification: Modal dialog with session stats
- Settings: Quick access to timer duration presets (25/45/60 min)

### Context Switcher Design

- Trigger: Command palette or keyboard shortcut
- Layout: Quick pick menu with grouped items
- Display: Context name, file count, branch name
- Actions: Switch, edit, delete

### Notification Panel

- Location: Dedicated sidebar panel
- Layout: Chronological list with priority badges
- Features:
  - Filter by source (Sentry/GitHub/Focus)
  - Clear all button
  - Click to open related resource
  - Dismiss individual notifications

## Configuration

### Extension Settings

```json
{
  "devProductivityHub.todo.enabled": {
    "type": "boolean",
    "default": true,
    "description": "Enable todo list feature"
  },
  "devProductivityHub.snippetBar.enabled": {
    "type": "boolean",
    "default": true,
    "description": "Enable snippet bar"
  },
  "devProductivityHub.snippetBar.position": {
    "type": "string",
    "enum": ["top", "bottom"],
    "default": "top",
    "description": "Position of snippet bar"
  },
  "devProductivityHub.focusMode.enabled": {
    "type": "boolean",
    "default": true,
    "description": "Enable focus mode feature"
  },
  "devProductivityHub.focusMode.defaultDuration": {
    "type": "number",
    "default": 25,
    "description": "Default focus session duration in minutes"
  },
  "devProductivityHub.contextSwitcher.enabled": {
    "type": "boolean",
    "default": true,
    "description": "Enable context switcher"
  },
  "devProductivityHub.contextSwitcher.autoDetect": {
    "type": "boolean",
    "default": true,
    "description": "Automatically detect work contexts"
  },
  "devProductivityHub.sentry.enabled": {
    "type": "boolean",
    "default": false,
    "description": "Enable Sentry monitoring"
  },
  "devProductivityHub.sentry.apiToken": {
    "type": "string",
    "default": "",
    "description": "Sentry API token"
  },
  "devProductivityHub.sentry.organization": {
    "type": "string",
    "default": "",
    "description": "Sentry organization slug"
  },
  "devProductivityHub.sentry.projects": {
    "type": "array",
    "default": [],
    "description": "Sentry project slugs to monitor"
  },
  "devProductivityHub.sentry.updateInterval": {
    "type": "number",
    "default": 60,
    "description": "Update interval in minutes"
  },
  "devProductivityHub.github.enabled": {
    "type": "boolean",
    "default": false,
    "description": "Enable GitHub monitoring"
  },
  "devProductivityHub.github.token": {
    "type": "string",
    "default": "",
    "description": "GitHub personal access token"
  },
  "devProductivityHub.github.repositories": {
    "type": "array",
    "default": [],
    "description": "GitHub repositories to monitor (format: owner/repo)"
  },
  "devProductivityHub.github.updateInterval": {
    "type": "number",
    "default": 30,
    "description": "Update interval in minutes"
  },
  "devProductivityHub.github.filterByUser": {
    "type": "boolean",
    "default": true,
    "description": "Only show events relevant to authenticated user"
  },
  "devProductivityHub.notifications.highPriorityImmediate": {
    "type": "boolean",
    "default": true,
    "description": "Show high priority notifications immediately"
  },
  "devProductivityHub.notifications.batchInterval": {
    "type": "number",
    "default": 15,
    "description": "Batch interval for medium priority notifications in minutes"
  }
}
```

## Security Considerations

1. **API Token Storage**: Store sensitive tokens using VS Code's SecretStorage API
2. **Token Validation**: Validate tokens before making API calls
3. **Rate Limiting**: Implement client-side rate limiting to avoid API abuse
4. **Content Security Policy**: Strict CSP for webviews to prevent XSS
5. **Input Sanitization**: Sanitize all user inputs before rendering in webviews
6. **HTTPS Only**: All external API calls must use HTTPS

## Deployment and Distribution

### Package Structure

```
dev-productivity-hub/
├── src/
│   ├── extension.ts
│   ├── managers/
│   ├── services/
│   ├── agents/
│   ├── ui/
│   └── types/
├── media/
│   ├── icons/
│   └── styles/
├── test/
├── package.json
├── tsconfig.json
└── README.md
```

### Build Process

1. Compile TypeScript to JavaScript
2. Bundle with esbuild for optimal size
3. Package with vsce (VS Code Extension CLI)
4. Generate .vsix file for distribution

### Publishing

- Publish to VS Code Marketplace
- Semantic versioning (MAJOR.MINOR.PATCH)
- Changelog for each release
- GitHub releases with .vsix attachments

## Future Enhancements

1. **Team Collaboration**: Share contexts and todos with team members
2. **Analytics Dashboard**: Visualize productivity metrics over time
3. **AI Code Suggestions**: Integrate with AI models for context-aware suggestions
4. **Custom Themes**: Allow users to customize UI appearance
5. **Mobile Companion**: Mobile app for viewing todos and notifications
6. **Integration Hub**: Support for additional MCP agents (Jira, Slack, etc.)
