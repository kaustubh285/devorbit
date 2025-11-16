# Changelog

All notable changes to the "DevOrbit" extension will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- Initial development in progress

### Fixed
- **Notes Feature**: Fixed webview provider registration issue
  - Added missing `"type": "webview"` property in package.json view configuration
  - Notes panel now displays correctly without "no data provider registered" error

## [0.1.0] - 2024-11-14

### Added

#### Core Features
- **Quick Notes**: Simple scratchpad for jotting down quick thoughts, code snippets, and debugging notes
  - Single scrollable text editor with monospace font
  - Auto-save functionality (500ms debounce)
  - Real-time character and line count statistics
  - Tab key support for proper indentation
  - Clear button with confirmation dialog
  - Workspace-specific storage
  - Configurable font size and auto-save delay

- **Todo List Management**: Built-in task management with priority levels, filtering, and sorting
  - Create, edit, and delete tasks with inline editing support
  - Set priority levels (low, medium, high) with visual indicators
  - Mark tasks as complete with checkbox interaction
  - Filter tasks by status (all, active, completed)
  - Sort tasks by priority, date, or alphabetically
  - Persistent storage across VS Code sessions
  - Keyboard shortcut: `Ctrl+Shift+T` / `Cmd+Shift+T` to add todos

- **Snippet Manager**: Quick access to code snippets and VS Code commands
  - Store and organize code snippets for instant insertion
  - Create shortcuts that execute VS Code commands
  - Visual tree view with icons and labels
  - Support for workspace and global snippets
  - Language-specific snippet support
  - Keyboard shortcut: `Ctrl+Shift+S` / `Cmd+Shift+S` to add snippets

- **Focus Mode**: Pomodoro-style timer for deep work sessions
  - Configurable focus session durations (default: 25 minutes)
  - Visual countdown timer in status bar
  - Pause, resume, and stop controls
  - Break notifications when sessions complete
  - Focus statistics tracking (total sessions, focus time, averages)
  - Keyboard shortcut: `Ctrl+Shift+F` / `Cmd+Shift+F` to toggle focus mode

- **Quick Links**: Fast access to frequently visited URLs
  - Store important links (documentation, dashboards, tickets)
  - One-click opening in default browser
  - Custom labels and icons for organization
  - Keyboard shortcut: `Ctrl+Shift+L` / `Cmd+Shift+L` to add links

- **Smart Notifications**: Priority-based notification system
  - High-priority notifications shown immediately
  - Medium and low-priority notifications batched at configurable intervals
  - Notification history panel for reviewing past alerts
  - Filter notifications by source (Sentry, GitHub, Focus Mode)
  - Dismiss individual notifications or clear all at once
  - Customizable notification preferences

#### MCP Integrations
- **Sentry Integration**: AI-powered error monitoring
  - Automatic error monitoring with configurable intervals
  - Intelligent grouping by error type and frequency
  - Notifications for new errors and significant trends
  - Direct links to Sentry dashboard
  - Support for multiple projects
  - Configurable error thresholds

- **GitHub Integration**: Repository activity monitoring
  - Monitor pull requests, issues, releases, and mentions
  - Filter events by relevance (assignments, reviews, mentions)
  - Configurable update intervals
  - Direct links to GitHub resources
  - Support for multiple repositories
  - Customizable event types

- **Universal MCP Agent**: Flexible integration framework
  - Connect to any Model Context Protocol (MCP) server
  - Configure AI-powered analysis prompts
  - Enable/disable tools individually
  - Test tools on-demand
  - View available tools from connected servers

#### Core Services
- **Storage Service**: Type-safe data persistence using VS Code's storage APIs
  - Workspace and global storage support
  - Generic methods for type-safe data access
  - Automatic serialization and deserialization

- **UI Service**: Unified interface for creating UI components
  - Factory methods for webviews, tree views, and status bar items
  - Consistent styling and theming
  - Helper methods for notifications

- **Configuration Service**: Centralized settings management
  - Type-safe configuration access
  - Validation for required settings
  - Configuration change listeners
  - Quick access to feature-specific settings

- **AI Service**: GitHub Copilot integration for intelligent features
  - AI-powered analysis of MCP tool results
  - Customizable prompts for different tools
  - Fallback handling when AI is unavailable

#### Security Features
- **Secure Token Storage**: VS Code SecretStorage API for sensitive data
  - Encrypted storage for API tokens
  - Automatic migration from settings to SecretStorage
  - Secure retrieval and management

- **Content Security Policy**: Strict CSP for all webviews
  - Prevention of XSS attacks
  - Restricted resource loading
  - Safe inline script handling

- **Input Sanitization**: Protection against malicious input
  - HTML special character escaping
  - URL validation before opening
  - Safe rendering in webviews

- **Rate Limiting**: Client-side API call throttling
  - Respect for API rate limit headers
  - Request queuing when rate limited
  - Exponential backoff for retries

#### UI Components
- Activity bar icon for quick access to all features
- Sidebar panels for Todo List, Snippets, Quick Links, and Notifications
- Status bar integration for Focus Mode timer
- Context menus for all interactive elements
- Inline editing support for todos and snippets
- Visual priority indicators and icons

#### Configuration
- Comprehensive settings for all features
- Feature enable/disable toggles
- Configurable update intervals for MCP agents
- Notification preferences and batching intervals
- API token configuration for external services
- Keyboard shortcut customization

### Changed
- N/A (initial release)

### Deprecated
- N/A (initial release)

### Removed
- N/A (initial release)

### Fixed
- N/A (initial release)

### Security
- Implemented secure token storage using VS Code SecretStorage API
- Added Content Security Policy for all webviews
- Implemented input sanitization for user-provided content
- Added rate limiting for external API calls

## Release Notes

### 0.1.0 - Initial Release

This is the first public release of DevOrbit! 🛰️

DevOrbit brings everything you need into perfect orbit around your development workflow—task management, code snippets, focus mode, and smart notifications, all within VS Code.

**Key Highlights:**
- ✅ Complete task management system with priorities and filtering
- ✂️ Quick-access snippet manager for code and commands
- 🎯 Pomodoro-style focus mode with statistics tracking
- 🔗 Quick links for frequently visited resources
- 🔔 Smart notification system with priority-based batching
- 🐛 Sentry integration for error monitoring
- 🐙 GitHub integration for repository activity
- 🤖 Universal MCP agent for custom integrations
- 🔒 Security-first design with encrypted token storage

**Getting Started:**
1. Install the extension
2. Open the Dev Productivity Hub panel from the activity bar
3. Enable the features you want to use in settings
4. Configure API tokens for Sentry and GitHub (optional)
5. Start being more productive!

**Feedback Welcome:**
This is our initial release, and we'd love to hear your feedback! Please report issues, suggest features, or share your experience on our [GitHub repository](https://github.com/your-org/devorbit).

---

[Unreleased]: https://github.com/your-org/devorbit/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/your-org/devorbit/releases/tag/v0.1.0
