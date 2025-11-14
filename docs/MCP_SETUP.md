# MCP Setup Guide

This guide explains how to configure MCP (Model Context Protocol) servers for the Dev Productivity Hub extension.

## What is MCP?

MCP (Model Context Protocol) allows VS Code extensions to interact with external services through standardized tools. The Dev Productivity Hub uses MCP to:

- Monitor Sentry errors
- Track GitHub pull requests and issues
- Automatically create intelligent todos using AI

## Prerequisites

- VS Code with MCP support
- GitHub Copilot (for AI-powered todo generation)
- Access to Sentry and/or GitHub

## Setting Up MCP Servers

### Option 1: Workspace-Level Configuration

Create or edit `.kiro/settings/mcp.json` in your workspace:

```json
{
  "mcpServers": {
    "sentry": {
      "command": "npx",
      "args": ["-y", "@sentry/mcp-server"],
      "env": {
        "SENTRY_AUTH_TOKEN": "your-sentry-auth-token",
        "SENTRY_ORG": "your-org-slug"
      }
    },
    "github": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-github"],
      "env": {
        "GITHUB_PERSONAL_ACCESS_TOKEN": "your-github-token"
      }
    }
  }
}
```

### Option 2: User-Level Configuration (Global)

Edit `~/.kiro/settings/mcp.json` for cross-workspace configuration:

```bash
# Create the directory if it doesn't exist
mkdir -p ~/.kiro/settings

# Edit the config file
code ~/.kiro/settings/mcp.json
```

Use the same JSON structure as above.

## Getting API Tokens

### Sentry Auth Token

1. Go to https://sentry.io/settings/account/api/auth-tokens/
2. Click "Create New Token"
3. Give it a name (e.g., "Dev Productivity Hub")
4. Select scopes:
   - `project:read`
   - `org:read`
   - `event:read`
5. Click "Create Token"
6. Copy the token and add it to your MCP config

### GitHub Personal Access Token

1. Go to https://github.com/settings/tokens
2. Click "Generate new token" → "Generate new token (classic)"
3. Give it a name (e.g., "Dev Productivity Hub")
4. Select scopes:
   - `repo` (for private repos)
   - `public_repo` (for public repos only)
   - `read:org` (if monitoring org repos)
5. Click "Generate token"
6. Copy the token and add it to your MCP config

## Configuring the Agents

### Sentry Agent Configuration

The Sentry agent needs to know which organization and projects to monitor.

1. Open Command Palette (`Cmd+Shift+P`)
2. Type "Preferences: Open User Settings (JSON)"
3. Add:

```json
{
  "devProductivityHub.mcp.enabled": true,
  "devProductivityHub.ai.enabled": true
}
```

The agent will automatically detect your Sentry organization from the MCP server configuration.

### GitHub Agent Configuration

The GitHub agent can monitor specific repositories or all accessible repos.

To configure specific repositories, you can store the configuration:

```typescript
// This will be stored automatically when you first run the agent
// Or you can set it programmatically
```

## Verifying MCP Setup

### 1. Check MCP Server Status

1. Open Command Palette
2. Type "MCP: Show MCP Servers"
3. Verify that `sentry` and `github` servers are listed and running

### 2. Test MCP Tools

1. Open Command Palette
2. Type "Developer: Show Running Extensions"
3. Find "Dev Productivity Hub"
4. Check the output channel for MCP-related logs

### 3. Manually Trigger Agents

```typescript
// In the extension development host, open the console and run:
vscode.commands.executeCommand('devProductivityHub.triggerSentryAgent');
vscode.commands.executeCommand('devProductivityHub.triggerGitHubAgent');
```

## Agent Behavior

### Sentry Agent

- **Runs every**: 10 minutes
- **Monitors**: Recent errors and issues
- **Creates todos for**: New errors since last check
- **AI Enhancement**: Generates debugging steps and root cause analysis

### GitHub Agent

- **Runs every**: 15 minutes
- **Monitors**: Open pull requests and issues
- **Creates todos for**: PRs needing review, issues needing attention
- **AI Enhancement**: Generates review checklists and implementation steps

## Troubleshooting

### MCP Server Not Starting

**Problem**: MCP server fails to start

**Solutions**:
1. Check that `npx` is available: `which npx`
2. Verify your API tokens are correct
3. Check the MCP output channel for errors
4. Try running the MCP server manually:
   ```bash
   npx -y @sentry/mcp-server
   ```

### No Todos Being Created

**Problem**: Agents run but don't create todos

**Solutions**:
1. Check if AI is enabled: `devProductivityHub.ai.enabled`
2. Verify GitHub Copilot is active
3. Check if there are actually new items to process
4. Look at the "Dev Hub MCP" output channel for errors

### Agent Disabled After Failures

**Problem**: Agent stops running after errors

**Solution**:
The orchestrator automatically disables agents after 3 consecutive failures. To re-enable:

1. Fix the underlying issue (API token, network, etc.)
2. Restart VS Code or reload the window
3. The agent will start fresh

### Rate Limiting

**Problem**: Getting rate limit errors

**Solutions**:
1. Increase the agent update interval in the code
2. Use a GitHub token with higher rate limits
3. Monitor fewer repositories

## Advanced Configuration

### Custom Update Intervals

Edit the agent files to change how often they run:

```typescript
// src/agents/SentryMCPAgent.ts
readonly updateInterval = 20 * 60 * 1000; // 20 minutes instead of 10

// src/agents/GitHubMCPAgent.ts
readonly updateInterval = 30 * 60 * 1000; // 30 minutes instead of 15
```

### Filtering Issues

You can modify the agents to filter which items create todos:

```typescript
// Only create todos for high-priority Sentry errors
if (issue.level === 'error' && issue.count > 10) {
  // Process this issue
}

// Only create todos for PRs with specific labels
if (pr.labels.includes('needs-review')) {
  // Process this PR
}
```

### Disabling AI

If you prefer basic todo generation without AI:

```json
{
  "devProductivityHub.ai.enabled": false
}
```

Todos will still be created, but without AI-generated subtasks and notes.

## Security Best Practices

1. **Never commit API tokens** to version control
2. **Use workspace-level config** for team projects (with tokens in environment variables)
3. **Use user-level config** for personal tokens
4. **Rotate tokens regularly**
5. **Use minimal required scopes** for tokens

## Example Workflow

Here's a typical workflow with MCP agents:

1. **Morning**: Start VS Code
2. **Agents activate**: Sentry and GitHub agents start monitoring
3. **10 minutes later**: Sentry agent finds 3 new errors
4. **AI processes**: Copilot analyzes errors and generates todos with debugging steps
5. **Todos created**: 3 new todos appear in your Todo List with actionable steps
6. **15 minutes later**: GitHub agent finds 2 PRs needing review
7. **AI processes**: Copilot generates review checklists
8. **Todos created**: 2 new todos with specific areas to review

You now have 5 actionable todos without manually checking Sentry or GitHub!

## Getting Help

- Check the [Creating Agents Guide](./CREATING_AGENTS.md) for custom agents
- Review the [MCP Orchestrator docs](./MCP_ORCHESTRATOR.md)
- Open an issue on GitHub for bugs or feature requests

## Next Steps

- Configure your MCP servers
- Enable the agents in settings
- Watch as todos are automatically created from your external services!
