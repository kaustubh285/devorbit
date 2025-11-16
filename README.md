# DevOrbit 🛰️

> Everything you need, revolving around your development workflow - task management, code snippets, focus mode, and smart notifications, all within VS Code.

[![VS Code Version](https://img.shields.io/badge/VS%20Code-1.85.0+-blue.svg)](https://code.visualstudio.com/)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

## Overview

DevOrbit is a comprehensive VS Code extension where everything you need revolves around your development workflow. Stop context-switching between multiple apps and keep your essential tools in perfect orbit—task management, quick-access snippets, Pomodoro-style focus sessions, and smart notifications.

## Features

### 📝 Todo List Management
Beautiful, built-in task management that keeps you organized without leaving your editor.

- Create, edit, and delete tasks with inline editing
- Set priority levels (low, medium, high) with visual indicators
- Mark tasks as complete with a single click
- Filter and sort tasks by status, priority, or date
- Persistent storage across VS Code sessions
- Keyboard shortcuts for quick task creation (`Ctrl+Shift+T` / `Cmd+Shift+T`)

### 📓 Quick Notes
A simple scratchpad for jotting down quick thoughts, code snippets, and debugging notes.

- Single, scrollable text editor for free-form notes
- Auto-save functionality (saves as you type)
- Monospace font perfect for code snippets
- Character and line count statistics
- Tab key support for indentation
- Persistent across VS Code sessions
- Clear button to reset notes

### ✂️ Snippet Manager
Quick access to frequently used code snippets and VS Code commands.

- Store code snippets for instant insertion at cursor position
- Create shortcuts that execute VS Code commands
- Organize snippets by language or category
- Visual tree view with icons and labels
- Workspace and global snippet support
- Keyboard shortcuts for adding snippets (`Ctrl+Shift+S` / `Cmd+Shift+S`)

### 🎯 Focus Mode
Pomodoro-style timer with UI modifications to help you maintain deep concentration.

- Configurable focus session durations (default: 25 minutes)
- Visual countdown timer in status bar
- Pause, resume, and stop controls
- Break notifications when sessions complete
- Track focus statistics (total sessions, focus time, averages)
- Keyboard shortcuts for toggling focus mode (`Ctrl+Shift+F` / `Cmd+Shift+F`)

### 🔗 Quick Links
Fast access to frequently visited URLs and resources.

- Store important links (documentation, dashboards, tickets)
- One-click opening in default browser
- Organize links with custom labels and icons
- Keyboard shortcuts for adding links (`Ctrl+Shift+L` / `Cmd+Shift+L`)

### 🔔 Smart Notifications
Priority-based notification system that keeps you informed without overwhelming you.

- High-priority notifications shown immediately
- Medium and low-priority notifications batched at configurable intervals
- Notification history panel for reviewing past alerts
- Filter notifications by source (Sentry, GitHub, Focus Mode)
- Dismiss individual notifications or clear all at once
- Customizable notification preferences

### 🐛 Sentry Integration (MCP)
AI-powered error monitoring that summarizes Sentry issues automatically.

- Hourly updates on application errors (configurable interval)
- Intelligent grouping by error type and frequency
- Notifications for new errors and significant trends
- Direct links to Sentry dashboard
- Configurable error thresholds
- Support for multiple projects

### 🐙 GitHub Integration (MCP)
Stay informed about repository activity without constantly checking GitHub.

- Monitor pull requests, issues, releases, and mentions
- Filter events by relevance (assignments, reviews, mentions)
- Configurable update intervals
- Direct links to GitHub resources
- Support for multiple repositories
- Customizable event types

### 🤖 Universal MCP Agent
Flexible integration with any Model Context Protocol (MCP) server.

- Connect to custom MCP servers
- Configure AI-powered analysis prompts
- Enable/disable tools individually
- Test tools on-demand
- View available tools from connected servers

## Compatibility

DevOrbit is designed to work with **VS Code and VS Code-based editors** including:

- ✅ **Visual Studio Code** (1.85.0+) - Full support
- ✅ **Cursor** - Core features fully supported
- ✅ **Kiro** - Core features fully supported
- ✅ **VSCodium** - Core features fully supported
- ✅ **Other VS Code forks** - Core features should work

### Feature Compatibility

**Core Features (Work Everywhere):**
- ✅ Todo List Management
- ✅ Quick Notes
- ✅ Snippet Manager
- ✅ Focus Mode
- ✅ Quick Links
- ✅ Smart Notifications

**AI-Powered Features (Require GitHub Copilot):**
- ⚠️ Sentry Integration (MCP)
- ⚠️ GitHub Integration (MCP)
- ⚠️ Universal MCP Agent

The extension gracefully handles AI unavailability - if GitHub Copilot isn't available, core features continue to work normally and MCP features are automatically disabled.

## Installation

### Option 1: Install from Source (Easiest for Now)

Perfect for trying out DevOrbit or contributing to development:

```bash
# Clone the repository
git clone https://github.com/your-org/devorbit.git
cd devorbit

# Install dependencies
npm install

# Build the extension
npm run build

# Open in VS Code and press F5
code .
```

Press `F5` in VS Code to launch the Extension Development Host with DevOrbit running.

**See [INSTALL_FROM_SOURCE.md](INSTALL_FROM_SOURCE.md) for detailed instructions.**

### Option 2: Install as VSIX

For a permanent installation:

```bash
# After cloning and building (steps above)
npm install -g @vscode/vsce
vsce package
code --install-extension devorbit-0.1.0.vsix
```

### Option 3: From GitHub Releases

1. Download the latest `.vsix` file from [Releases](https://github.com/your-org/devorbit/releases)
2. Open VS Code
3. Go to Extensions (`Ctrl+Shift+X` / `Cmd+Shift+X`)
4. Click the `...` menu → "Install from VSIX..."
5. Choose the downloaded file

### Option 4: From VS Code Marketplace (Coming Soon)

Once published, you'll be able to install directly from the marketplace:

1. Open VS Code
2. Go to Extensions (`Ctrl+Shift+X` / `Cmd+Shift+X`)
3. Search for "DevOrbit"
4. Click Install

## Configuration

### Quick Start

1. Open the Command Palette (`Ctrl+Shift+P` / `Cmd+Shift+P`)
2. Type "Dev Hub: Open Extension Settings"
3. Enable the features you want to use
4. Configure API tokens for Sentry and GitHub integrations (if needed)

### Feature Configuration

#### Todo List

```json
{
  "devProductivityHub.todo.enabled": true
}
```

#### Snippet Manager

```json
{
  "devProductivityHub.snippetBar.enabled": true,
  "devProductivityHub.snippetBar.position": "top"
}
```

#### Focus Mode

```json
{
  "devProductivityHub.focusMode.enabled": true,
  "devProductivityHub.focusMode.defaultDuration": 25
}
```

#### Sentry Integration

```json
{
  "devProductivityHub.sentry.enabled": true,
  "devProductivityHub.sentry.apiToken": "your-sentry-api-token",
  "devProductivityHub.sentry.organization": "your-org-slug",
  "devProductivityHub.sentry.projects": ["project-1", "project-2"],
  "devProductivityHub.sentry.updateInterval": 60,
  "devProductivityHub.sentry.errorThreshold": 5
}
```

**Getting a Sentry API Token:**
1. Log in to Sentry
2. Go to Settings → Account → API → Auth Tokens
3. Click "Create New Token"
4. Select scopes: `project:read`, `org:read`
5. Copy the token and paste it into the extension settings

#### GitHub Integration

```json
{
  "devProductivityHub.github.enabled": true,
  "devProductivityHub.github.token": "your-github-token",
  "devProductivityHub.github.repositories": ["owner/repo1", "owner/repo2"],
  "devProductivityHub.github.updateInterval": 30,
  "devProductivityHub.github.filterByUser": true,
  "devProductivityHub.github.eventTypes": ["pull_request", "issue", "mention", "review"]
}
```

**Getting a GitHub Token:**
1. Go to GitHub Settings → Developer settings → Personal access tokens → Tokens (classic)
2. Click "Generate new token (classic)"
3. Select scopes: `repo`, `notifications`
4. Generate and copy the token
5. Paste it into the extension settings

#### Notifications

```json
{
  "devProductivityHub.notifications.highPriorityImmediate": true,
  "devProductivityHub.notifications.batchInterval": 15,
  "devProductivityHub.notifications.lowPriorityBatchInterval": 60
}
```

#### MCP Agents

```json
{
  "devProductivityHub.mcp.enabled": true,
  "devProductivityHub.mcp.updateInterval": 15
}
```

### Complete Settings Reference

See the [Configuration Guide](docs/CONFIGURATION.md) for a complete list of all available settings.

## Usage

### Managing Todos

1. **Add a Todo:**
   - Click the `+` icon in the Todo List panel
   - Or use keyboard shortcut: `Ctrl+Shift+T` / `Cmd+Shift+T`
   - Enter title and optional description
   - Set priority level

2. **Complete a Todo:**
   - Click the checkbox next to the todo item
   - Or right-click and select "Toggle Complete"

3. **Edit a Todo:**
   - Click the edit icon next to the todo item
   - Or click directly on the todo text for inline editing

4. **Filter and Sort:**
   - Use the filter icon to show all, active, or completed todos
   - Use the sort icon to sort by priority, date, or alphabetically

### Using Snippets

1. **Add a Snippet:**
   - Click the `+` icon in the Snippets panel
   - Or use keyboard shortcut: `Ctrl+Shift+S` / `Cmd+Shift+S`
   - Enter label, content, and optional language

2. **Insert a Snippet:**
   - Click on a snippet in the panel
   - Or right-click and select "Insert Snippet"
   - The snippet content will be inserted at your cursor position

3. **Edit a Snippet:**
   - Right-click on a snippet and select "Edit Snippet"
   - Update the content and save

### Using Focus Mode

1. **Start a Focus Session:**
   - Click the Focus Mode icon in the status bar
   - Or use keyboard shortcut: `Ctrl+Shift+F` / `Cmd+Shift+F`
   - Choose duration (or use default)

2. **During a Session:**
   - Timer counts down in the status bar
   - UI elements are dimmed to reduce distractions
   - Notifications are queued for later

3. **Pause or Stop:**
   - Click the timer in the status bar
   - Choose to pause, resume, or stop the session

4. **View Statistics:**
   - Hover over the Focus Mode icon to see stats
   - Track total sessions, focus time, and averages

### Managing Quick Links

1. **Add a Link:**
   - Click the `+` icon in the Quick Links panel
   - Or use keyboard shortcut: `Ctrl+Shift+L` / `Cmd+Shift+L`
   - Enter label and URL

2. **Open a Link:**
   - Click on a link in the panel
   - The URL opens in your default browser

### Viewing Notifications

1. **Notification History:**
   - Open the Notifications panel in the sidebar
   - View all notifications chronologically

2. **Filter Notifications:**
   - Click the filter icon
   - Choose to show all, or filter by source (Sentry, GitHub, Focus)

3. **Dismiss Notifications:**
   - Click the dismiss icon on individual notifications
   - Or click "Clear All" to dismiss all notifications

### Working with MCP Tools

1. **View Available Tools:**
   - Open the Command Palette
   - Run "Dev Hub: Debug: Show Available MCP Tools"

2. **Configure a Tool:**
   - Right-click on a tool in the MCP Tools panel
   - Select "Edit Analysis Prompt"
   - Customize the AI prompt for analysis

3. **Test a Tool:**
   - Right-click on a tool
   - Select "Test Tool Now"
   - View results in the notification panel

## Keyboard Shortcuts

| Command | Windows/Linux | macOS |
|---------|---------------|-------|
| Add Todo | `Ctrl+Shift+T` | `Cmd+Shift+T` |
| Add Snippet | `Ctrl+Shift+S` | `Cmd+Shift+S` |
| Toggle Focus Mode | `Ctrl+Shift+F` | `Cmd+Shift+F` |
| Add Quick Link | `Ctrl+Shift+L` | `Cmd+Shift+L` |
| Create Reminder | `Ctrl+Shift+R` | `Cmd+Shift+R` |

## Troubleshooting

### Extension Not Activating

**Problem:** The extension doesn't appear in the activity bar or sidebar.

**Solution:**
1. Check that the extension is installed and enabled in the Extensions view
2. Reload VS Code window (`Ctrl+R` / `Cmd+R`)
3. Check the Output panel (select "Dev Productivity Hub" from dropdown) for errors

### Sentry Integration Not Working

**Problem:** Not receiving Sentry notifications or seeing errors.

**Solution:**
1. Verify your Sentry API token is correct
2. Check that the organization and project slugs match your Sentry account
3. Ensure the token has `project:read` and `org:read` scopes
4. Check the Output panel for API errors
5. Try running "Dev Hub: Show MCP Agent Status" to see agent state

### GitHub Integration Not Working

**Problem:** Not receiving GitHub notifications.

**Solution:**
1. Verify your GitHub personal access token is correct
2. Check that the token has `repo` and `notifications` scopes
3. Ensure repository names are in the correct format: `owner/repo`
4. Check the Output panel for API errors
5. Verify `devProductivityHub.github.enabled` is set to `true`

### Focus Mode Not Dimming UI

**Problem:** Focus mode timer starts but UI doesn't change.

**Solution:**
1. This is a known limitation - VS Code's API doesn't allow extensions to modify all UI elements
2. The timer and notification queuing still work
3. Consider using VS Code's built-in Zen Mode (`Ctrl+K Z` / `Cmd+K Z`) alongside Focus Mode

### Snippets Not Inserting

**Problem:** Clicking a snippet doesn't insert content.

**Solution:**
1. Ensure you have an active text editor open
2. Check that the cursor is in an editable area
3. Verify the snippet content is not empty
4. Try reloading the window

### High Memory Usage

**Problem:** VS Code using excessive memory with the extension enabled.

**Solution:**
1. Disable unused features in settings
2. Reduce MCP agent update intervals
3. Clear notification history regularly
4. Limit the number of monitored repositories/projects

### API Rate Limiting

**Problem:** Receiving rate limit errors from Sentry or GitHub.

**Solution:**
1. Increase the update interval in settings
2. Reduce the number of monitored projects/repositories
3. Check if other applications are using the same API tokens
4. Wait for the rate limit to reset (usually 1 hour)

### Extension Slowing Down VS Code

**Problem:** VS Code feels sluggish after installing the extension.

**Solution:**
1. Disable features you don't use
2. Increase update intervals for MCP agents
3. Clear notification history
4. Check the Output panel for errors that might cause retry loops
5. Consider disabling auto-detection for context switcher

## Support

- **Issues:** [GitHub Issues](https://github.com/your-org/devorbit/issues)
- **Discussions:** [GitHub Discussions](https://github.com/your-org/devorbit/discussions)
- **Documentation:** [Full Documentation](docs/)

## Contributing

Contributions are welcome! Please see [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

## Development

### Prerequisites

- Node.js 20.x or higher
- VS Code 1.85.0 or higher
- npm or yarn

### Setup

```bash
# Clone the repository
git clone https://github.com/your-org/devorbit.git
cd devorbit

# Install dependencies
npm install

# Build the extension
npm run build
```

### Development Workflow

```bash
# Watch mode for development
npm run watch

# Lint code
npm run lint

# Format code
npm run format

# Check formatting
npm run format:check
```

### Testing

1. Press `F5` in VS Code to open a new Extension Development Host window
2. Test your changes in the development window
3. Check the Debug Console for logs and errors

### Project Structure

```
devorbit/
├── src/
│   ├── extension.ts       # Extension entry point
│   ├── managers/          # Feature managers (Todo, Snippet, Focus, etc.)
│   ├── services/          # Core services (Storage, UI, Configuration)
│   ├── agents/            # MCP agents (Sentry, GitHub, Universal)
│   ├── orchestrator/      # MCP orchestration
│   ├── ui/                # UI components (TreeProviders, WebviewProviders)
│   ├── types/             # TypeScript type definitions
│   └── utils/             # Utility functions (security, rate limiting)
├── media/
│   ├── icons/             # Extension icons
│   └── styles/            # Webview CSS
├── docs/                  # Documentation
├── dist/                  # Compiled output
└── package.json           # Extension manifest
```

## License

MIT License - see [LICENSE](LICENSE) for details.

## Acknowledgments

- Built with the [VS Code Extension API](https://code.visualstudio.com/api)
- Inspired by productivity tools like Todoist, Notion, and Pomodoro timers

---

**Made with ❤️ for developers who want to stay in orbit. 🛰️**
