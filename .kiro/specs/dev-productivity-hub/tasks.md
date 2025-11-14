# Implementation Plan

## Project Information

**Project Name:** DevOrbit  
**Tagline:** Everything you need, revolving around your development workflow  
**Package Name:** `devorbit`  
**Display Name:** DevOrbit  
**Theme:** Space/Satellite (🛰️)  
**Status:** Initial Release (v0.1.0)

**Branding:**
- Icon: Satellite with orbit rings, solar panels, and antenna
- Color Palette: Blue (#4a9eff), Purple (#7c3aed), Orange (#f59e0b), Deep Space (#0a0e27)
- Metaphor: All productivity tools orbiting around the developer's workflow

**Current Features (Implemented):**
- ✅ Todo List Management
- ✅ Snippet Manager
- ✅ Focus Mode
- ✅ Quick Links
- ✅ Smart Notifications

**Coming Soon:**
- ⏳ Sentry Integration (MCP)
- ⏳ GitHub Integration (MCP)
- ⏳ Universal MCP Agent

---

## Implementation Tasks

- [x] 1. Set up VS Code extension project structure
  - Initialize TypeScript project with VS Code extension template
  - Configure esbuild for bundling
  - Set up ESLint and Prettier for code quality
  - Create directory structure (managers/, services/, agents/, ui/, types/)
  - Configure package.json with extension metadata and activation events
  - _Requirements: 8.1, 8.5_

- [x] 2. Implement core services layer
  - [x] 2.1 Create Storage Service
    - Implement IStorageService interface with get/set/delete/keys methods
    - Wrap VS Code's workspace and global state APIs
    - Add type-safe generic methods for data access
    - _Requirements: 8.5_
  
  - [x] 2.2 Create UI Service
    - Implement IUIService interface for webview, tree view, and status bar creation
    - Add helper methods for showing notifications
    - Create factory methods for consistent UI component creation
    - _Requirements: 8.6_
  
  - [x] 2.3 Create Configuration Service
    - Read extension settings from VS Code configuration API
    - Implement validation for required settings (API tokens, intervals)
    - Provide typed configuration objects for each feature
    - Add configuration change listeners
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5_

- [x] 3. Implement Todo Manager and UI
  - [x] 3.1 Create Todo data models and interfaces
    - Define TodoItem interface with all properties
    - Define ITodoManager interface with CRUD methods
    - Create TodoManager class implementing the interface
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5_
  
  - [x] 3.2 Implement Todo storage operations
    - Implement getTodos, addTodo, updateTodo, deleteTodo methods
    - Use Storage Service for persistence
    - Generate UUIDs for todo items
    - Handle timestamps (createdAt, updatedAt)
    - _Requirements: 1.2, 1.3, 1.4, 1.5_
  
  - [x] 3.3 Create Todo TreeView provider
    - Implement vscode.TreeDataProvider<TodoItem>
    - Create tree items with checkboxes and labels
    - Add icons for priority levels
    - Implement refresh mechanism
    - _Requirements: 1.1, 1.6_
  
  - [x] 3.4 Implement Todo UI interactions
    - Register commands for add, edit, delete, toggle complete
    - Add inline editing support
    - Implement drag-and-drop reordering
    - Add filter and sort options
    - _Requirements: 1.2, 1.3, 1.4, 1.5_
  
  - [ ]* 3.5 Write unit tests for Todo Manager
    - Test CRUD operations
    - Test data persistence
    - Test edge cases (empty list, invalid IDs)
    - _Requirements: 1.2, 1.3, 1.4, 1.5_

- [x] 4. Implement Snippet Manager and Bar
  - [x] 4.1 Create Snippet data models and interfaces
    - Define Snippet and Shortcut interfaces
    - Define ISnippetManager interface
    - Create SnippetManager class
    - _Requirements: 2.1, 2.2, 2.3, 2.4_
  
  - [x] 4.2 Implement Snippet storage operations
    - Implement getSnippets, addSnippet, updateSnippet, deleteSnippet
    - Use Storage Service for persistence
    - Support both workspace and global snippets
    - _Requirements: 2.3, 2.5_
  
  - [x] 4.3 Create Snippet Bar webview
    - Create HTML/CSS for horizontal scrollable bar
    - Implement React component for snippet items
    - Add icons and tooltips
    - Position webview at top of editor area
    - _Requirements: 2.1, 2.6_
  
  - [x] 4.4 Implement snippet insertion logic
    - Get active text editor
    - Insert snippet content at cursor position
    - Handle language-specific snippets
    - Support snippet variables (e.g., ${1:placeholder})
    - _Requirements: 2.2_
  
  - [x] 4.5 Implement shortcut execution
    - Execute VS Code commands with arguments
    - Handle command errors gracefully
    - _Requirements: 2.4_
  
  - [x] 4.6 Create snippet management UI
    - Add dialog for creating/editing snippets
    - Implement context menu for edit/delete
    - Add "+" button for new snippets
    - _Requirements: 2.3, 2.4_
  
  - [ ]* 4.7 Write unit tests for Snippet Manager
    - Test snippet CRUD operations
    - Test snippet insertion logic
    - Test shortcut execution
    - _Requirements: 2.2, 2.3, 2.4_

- [ ] 5. Implement Focus Mode Manager
  - [x] 5.1 Create Focus Mode data models and interfaces
    - Define FocusSession and FocusStats interfaces
    - Define IFocusManager interface
    - Create FocusManager class
    - _Requirements: 5.1, 5.2, 5.5_
  
  - [x] 5.2 Implement focus session timer
    - Create countdown timer using setInterval
    - Implement start, pause, stop methods
    - Track remaining time and update status bar
    - Handle timer expiration
    - _Requirements: 5.2, 5.4_
  
  - [ ] 5.3 Implement UI dimming effects
    - Reduce opacity of sidebar panels
    - Hide non-essential status bar items
    - Apply CSS changes to VS Code UI
    - Restore UI on focus session end
    - _Requirements: 5.3_
  
  - [x] 5.4 Implement focus statistics tracking
    - Track completed sessions
    - Calculate total focus time
    - Store statistics in global state
    - Display stats in status bar or panel
    - _Requirements: 5.5_
  
  - [x] 5.5 Create focus mode status bar item
    - Show countdown timer
    - Add start/pause/stop buttons
    - Display session stats on hover
    - _Requirements: 5.2, 5.4, 5.5_
  
  - [x] 5.6 Implement break notifications
    - Show modal dialog when timer expires
    - Display session statistics
    - Offer to start break timer or new session
    - _Requirements: 5.4_
  
  - [ ]* 5.7 Write unit tests for Focus Manager
    - Test timer logic
    - Test statistics calculation
    - Test session state transitions
    - _Requirements: 5.2, 5.4, 5.5_

- [ ] 6. Implement Context Switcher Manager
  - [ ] 6.1 Create Context data models and interfaces
    - Define WorkContext and ContextResources interfaces
    - Define IContextManager interface
    - Create ContextManager class
    - _Requirements: 6.1, 6.2, 6.5_
  
  - [ ] 6.2 Implement context storage operations
    - Implement getContexts, createContext, updateContext, deleteContext
    - Use Storage Service for persistence
    - Track lastAccessed timestamps
    - _Requirements: 6.1, 6.5_
  
  - [ ] 6.3 Implement context detection algorithm
    - Monitor file access using VS Code's onDidOpenTextDocument
    - Group files by common path prefixes
    - Associate with current Git branch
    - Link to todos with matching keywords
    - Create auto-detected contexts
    - _Requirements: 6.2, 6.6_
  
  - [ ] 6.4 Implement context switching logic
    - Open associated files in editor
    - Switch Git branch using VS Code Git API
    - Restore todo filter state
    - Update lastAccessed timestamp
    - _Requirements: 6.4_
  
  - [ ] 6.5 Create context switcher quick pick UI
    - Implement vscode.QuickPick interface
    - Display contexts with file count and branch name
    - Add actions for switch, edit, delete
    - Group by auto-detected vs manual contexts
    - _Requirements: 6.3, 6.4_
  
  - [ ] 6.6 Implement manual context creation
    - Add command to create new context
    - Capture current open files and branch
    - Allow user to name context
    - _Requirements: 6.6_
  
  - [ ]* 6.7 Write unit tests for Context Manager
    - Test context detection algorithm
    - Test context switching logic
    - Test storage operations
    - _Requirements: 6.2, 6.4, 6.5_

- [x] 7. Implement MCP Orchestrator
  - [x] 7.1 Create MCP Agent interfaces
    - Define IMCPAgent interface
    - Define IMCPOrchestrator interface
    - Define AgentResult interface
    - Create MCPOrchestrator class
    - _Requirements: 3.1, 4.1_
  
  - [x] 7.2 Implement agent registration and lifecycle
    - Implement registerAgent method
    - Implement startAgent and stopAgent methods
    - Track agent states (running, stopped, error)
    - Handle agent initialization and shutdown
    - _Requirements: 3.1, 4.1_
  
  - [x] 7.3 Implement agent scheduling
    - Create interval-based task scheduler
    - Support configurable update intervals
    - Handle concurrent agent executions
    - Implement retry logic with exponential backoff
    - _Requirements: 3.2, 3.5, 4.2_
  
  - [x] 7.4 Implement agent error handling
    - Catch and log agent errors
    - Restart agents after failures
    - Disable agents after 3 consecutive failures
    - Notify user of agent errors
    - _Requirements: 3.1, 4.1_
  
  - [ ]* 7.5 Write unit tests for MCP Orchestrator
    - Test agent registration
    - Test scheduling logic
    - Test error handling and retry
    - _Requirements: 3.1, 3.2, 4.1, 4.2_

- [ ] 8. Implement Sentry MCP Agent
  - [x] 8.1 Create Sentry Agent class
    - Implement IMCPAgent interface
    - Define SentryConfig interface
    - Create SentryMCPAgent class
    - _Requirements: 3.1_
  
  - [x] 8.2 Implement Sentry API integration
    - Install Sentry SDK or use REST API
    - Authenticate using API token
    - Query errors for specified projects
    - Handle API rate limits and errors
    - _Requirements: 3.1, 3.6_
  
  - [ ] 8.3 Implement error monitoring logic
    - Query errors from last interval period
    - Group errors by type and frequency
    - Identify new error types
    - Calculate error rate trends
    - _Requirements: 3.2, 3.3_
  
  - [ ] 8.4 Implement notification generation
    - Create notifications for new errors
    - Set priority based on error severity and frequency
    - Include error details and Sentry dashboard link
    - Format error summaries for readability
    - _Requirements: 3.3, 3.4, 3.6_
  
  - [ ] 8.5 Implement configuration handling
    - Read Sentry settings from extension configuration
    - Validate API token and organization
    - Support configurable update interval
    - Handle missing or invalid configuration
    - _Requirements: 3.5, 8.3_
  
  - [ ]* 8.6 Write unit tests for Sentry Agent
    - Test API integration with mocked responses
    - Test error grouping and trend detection
    - Test notification generation
    - _Requirements: 3.2, 3.3, 3.4_

- [ ] 9. Implement GitHub MCP Agent
  - [ ] 9.1 Create GitHub Agent class
    - Implement IMCPAgent interface
    - Define GitHubConfig and GitHubEventType interfaces
    - Create GitHubMCPAgent class
    - _Requirements: 4.1_
  
  - [ ] 9.2 Implement GitHub API integration
    - Install Octokit (GitHub API client)
    - Authenticate using personal access token
    - Query repository events
    - Handle API rate limits and pagination
    - _Requirements: 4.1, 4.7_
  
  - [ ] 9.3 Implement event filtering logic
    - Filter by configured event types
    - Filter by user relevance (mentions, assignments, reviews)
    - Deduplicate events from previous intervals
    - Sort events by timestamp
    - _Requirements: 4.3, 4.6_
  
  - [ ] 9.4 Implement notification generation
    - Create notifications for relevant events
    - Set priority based on event type
    - Include event details and GitHub link
    - Format event summaries for readability
    - _Requirements: 4.4, 4.7_
  
  - [ ] 9.5 Implement configuration handling
    - Read GitHub settings from extension configuration
    - Validate access token and repositories
    - Support configurable update interval and event types
    - Handle missing or invalid configuration
    - _Requirements: 4.5, 8.3_
  
  - [ ]* 9.6 Write unit tests for GitHub Agent
    - Test API integration with mocked responses
    - Test event filtering logic
    - Test notification generation
    - _Requirements: 4.3, 4.4, 4.6_

- [x] 10. Implement Notification Manager
  - [x] 10.1 Create Notification data models and interfaces
    - Define Notification and NotificationAction interfaces
    - Define INotificationManager interface
    - Create NotificationManager class
    - _Requirements: 7.1, 7.5_
  
  - [x] 10.2 Implement notification storage and history
    - Store notifications in global state
    - Limit history to 100 most recent items
    - Implement getNotificationHistory method
    - Implement clearHistory method
    - _Requirements: 7.5_
  
  - [x] 10.3 Implement priority-based notification display
    - Show high-priority notifications immediately
    - Batch medium-priority notifications (15 min intervals)
    - Batch low-priority notifications (60 min intervals)
    - Use VS Code's notification API
    - _Requirements: 7.1, 7.2, 7.3_
  
  - [x] 10.4 Implement notification actions
    - Add action buttons to notifications
    - Execute commands when actions are clicked
    - Open links in browser
    - _Requirements: 7.1_
  
  - [x] 10.5 Create notification history panel
    - Create TreeView for notification history
    - Display notifications with priority badges
    - Add filter by source (Sentry/GitHub/Focus)
    - Implement dismiss and clear all actions
    - _Requirements: 7.5, 7.6_
  
  - [x] 10.6 Implement notification preferences
    - Read notification settings from configuration
    - Support disabling immediate high-priority notifications
    - Support configurable batch intervals
    - _Requirements: 7.4_
  
  - [ ]* 10.7 Write unit tests for Notification Manager
    - Test priority-based display logic
    - Test batching intervals
    - Test notification history management
    - _Requirements: 7.1, 7.2, 7.3, 7.5_

- [x] 11. Implement extension configuration and settings
  - [x] 11.1 Define extension settings in package.json
    - Add all configuration properties for each feature
    - Define types, defaults, and descriptions
    - Group settings by feature
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5_
  
  - [x] 11.2 Implement settings validation
    - Validate API tokens are not empty when features are enabled
    - Validate numeric settings (intervals, thresholds)
    - Show error messages for invalid settings
    - _Requirements: 8.4_
  
  - [x] 11.3 Implement feature enable/disable logic
    - Check feature flags before initializing managers
    - Disable UI components when features are disabled
    - Apply changes without requiring restart
    - _Requirements: 8.2, 8.6_
  
  - [x] 11.4 Create settings UI helpers
    - Add commands to open specific settings sections
    - Provide quick links from error messages
    - _Requirements: 8.1_

- [x] 12. Implement extension activation and initialization
  - [x] 12.1 Create extension entry point
    - Implement activate function in extension.ts
    - Initialize all services (Storage, UI, Configuration)
    - Register all managers based on feature flags
    - Set up MCP Orchestrator and agents
    - _Requirements: 8.1, 8.2_
  
  - [x] 12.2 Register VS Code commands
    - Register commands for all features
    - Map commands to manager methods
    - Add keyboard shortcuts in package.json
    - _Requirements: 1.2, 1.3, 1.4, 1.5, 2.2, 5.1, 6.3_
  
  - [x] 12.3 Register UI components
    - Register activity bar icons
    - Register sidebar panels (Todo, Notifications)
    - Register webviews (Snippet Bar)
    - Register status bar items (Focus Timer)
    - _Requirements: 1.1, 2.1, 5.2, 7.5_
  
  - [x] 12.4 Implement deactivate function
    - Stop all MCP agents
    - Clear timers and intervals
    - Dispose of UI components
    - Save pending state changes
    - _Requirements: 8.6_
  
  - [ ]* 12.5 Write integration tests for extension lifecycle
    - Test extension activation
    - Test command registration
    - Test UI component creation
    - Test deactivation and cleanup
    - _Requirements: 8.1, 8.2, 8.6_

- [x] 13. Implement security features
  - [x] 13.1 Implement secure token storage
    - Use VS Code's SecretStorage API for API tokens
    - Migrate tokens from settings to SecretStorage
    - Update Configuration Service to use SecretStorage
    - _Requirements: 8.3_
  
  - [x] 13.2 Implement Content Security Policy for webviews
    - Define strict CSP for all webviews
    - Allow only necessary resources
    - Prevent inline scripts and styles
    - _Requirements: 2.1, 4.3_
  
  - [x] 13.3 Implement input sanitization
    - Sanitize user inputs before rendering in webviews
    - Escape HTML special characters
    - Validate URLs before opening
    - _Requirements: 1.2, 2.3_
  
  - [x] 13.4 Implement rate limiting for API calls
    - Add client-side rate limiting for Sentry and GitHub APIs
    - Respect API rate limit headers
    - Queue requests when rate limited
    - _Requirements: 3.1, 4.1_

- [x] 14. Create extension UI assets and styling
  - [x] 14.1 Create extension icons
    - Design activity bar icon
    - Create icons for todo priorities
    - Create icons for snippets and shortcuts
    - Create icons for notification sources
    - _Requirements: 1.1, 1.6, 2.1, 7.5_
  
  - [x] 14.2 Create webview styles
    - Design CSS for Snippet Bar
    - Design CSS for notification history
    - Ensure theme compatibility (light/dark)
    - Make responsive for different editor widths
    - _Requirements: 2.1, 2.6, 7.5_
  
  - [x] 14.3 Implement accessibility features
    - Add ARIA labels to UI components
    - Ensure keyboard navigation works
    - Test with screen readers
    - Add high contrast theme support
    - _Requirements: 1.1, 2.1, 7.5_

- [x] 15. Create documentation and packaging
  - [x] 15.1 Write README.md
    - Add extension overview and features
    - Add installation instructions
    - Add configuration guide
    - Add usage examples with screenshots
    - Add troubleshooting section
    - _Requirements: 8.1_
  
  - [x] 15.2 Write CHANGELOG.md
    - Document initial release features
    - Follow Keep a Changelog format
    - _Requirements: 8.1_
  
  - [x] 15.3 Configure extension packaging
    - Update package.json with metadata
    - Add extension icon and banner
    - Configure .vscodeignore
    - Test packaging with vsce
    - _Requirements: 8.1_
  
  - [ ]* 15.4 Create user documentation
    - Write detailed feature guides
    - Create video tutorials
    - Add FAQ section
    - _Requirements: 8.1_
