# Quick MCP Setup Guide

The Universal MCP Agent automatically works with **any** MCP server you have configured in VS Code!

## How It Works

```
Your MCP Servers → Universal Agent discovers tools → You enable what to monitor → 
AI analyzes periodically → Creates intelligent todos
```

## Setup Steps

### 1. Configure MCP Servers (if not already done)

Add MCP servers to `.kiro/settings/mcp.json` or `~/.kiro/settings/mcp.json`:

```json
{
  "mcpServers": {
    "sentry": {
      "command": "npx",
      "args": ["-y", "@sentry/mcp-server"],
      "env": {
        "SENTRY_AUTH_TOKEN": "your-token"
      }
    },
    "github": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-github"],
      "env": {
        "GITHUB_PERSONAL_ACCESS_TOKEN": "your-token"
      }
    }
  }
}
```

### 2. Enable MCP Monitoring

Open VS Code settings and enable:
```json
{
  "devProductivityHub.mcp.enabled": true,
  "devProductivityHub.ai.enabled": true
}
```

### 3. Configure Which Tools to Monitor

1. Open Command Palette (`Cmd+Shift+P`)
2. Type: **"Dev Hub: Configure MCP Tools"**
3. You'll see a list of all available MCP tools from your configured servers
4. Select a tool to:
   - ✅ Enable/disable monitoring
   - ✏️ Customize the AI analysis prompt
   - ⚙️ Set tool parameters
   - ▶️ Test it immediately

### 4. Customize AI Analysis (Optional)

For each tool, you can customize how AI analyzes the data:

**Example for Sentry:**
```
Analyze these Sentry errors and create todos for fixing critical issues. 
Focus on errors with >50 occurrences or that appeared in the last 24 hours.
For each error, suggest specific debugging steps.
```

**Example for GitHub:**
```
Analyze these GitHub PRs and create review todos. 
Only create todos for PRs that:
- Have been open for >2 days
- Are marked as "ready for review"
- Don't have my approval yet

For each PR, create a checklist of what to review.
```

## Example Workflow

### Initial Setup
```
1. You have Sentry MCP configured
2. Run "Configure MCP Tools"
3. See: "Sentry List Issues" (disabled)
4. Enable it
5. Customize prompt: "Focus on production errors only"
6. Test it → Creates 3 todos with debugging steps
```

### Ongoing Use
```
Every 15 minutes:
1. Agent checks Sentry for new errors
2. AI analyzes: "3 new critical errors found"
3. AI creates todos:
   - "Fix TypeError in checkout flow (47 users affected)"
     • Check if cart.items is null
     • Add defensive null check
     • Add error boundary
     • Test with empty cart
```

## Available MCP Servers

Here are some popular MCP servers you can use:

### Official Servers
- **Sentry** - Error monitoring
- **GitHub** - PRs, issues, repos
- **GitLab** - Similar to GitHub
- **Slack** - Messages, channels
- **Linear** - Project management
- **Jira** - Issue tracking

### Community Servers
- **PostgreSQL** - Database queries
- **AWS** - Cloud resources
- **Google Drive** - Documents
- **Notion** - Notes and databases

## Configuration Examples

### Monitor Sentry Production Errors Only

```json
// In "Configure MCP Tools" → Sentry → Edit Parameters
{
  "environment": "production",
  "level": "error"
}
```

### Monitor GitHub PRs for Specific Repo

```json
// In "Configure MCP Tools" → GitHub → Edit Parameters
{
  "owner": "your-org",
  "repo": "your-repo",
  "state": "open"
}
```

### Custom Analysis Prompts

**For Database Monitoring:**
```
Analyze these slow queries and create optimization todos.
Focus on queries taking >1 second.
Suggest specific index additions or query rewrites.
```

**For Slack Monitoring:**
```
Analyze these Slack messages and create todos for:
- Direct action items mentioned
- Questions directed at me
- Important announcements needing follow-up
```

## Tips

### 1. Start Small
Enable one tool at a time to see how it works.

### 2. Refine Prompts
If you get too many/few todos, adjust the AI prompt to be more specific.

### 3. Use Parameters
Most MCP tools accept parameters to filter data. Use them to reduce noise.

### 4. Test Before Enabling
Use the "Test Now" feature to see what todos would be created before enabling monitoring.

### 5. Adjust Interval
If you want more/less frequent checks:
```json
{
  "devProductivityHub.mcp.updateInterval": 30  // 30 minutes instead of 15
}
```

## Troubleshooting

### No Tools Showing Up

**Problem**: "Configure MCP Tools" shows no tools

**Solution**:
1. Check your MCP servers are configured correctly
2. Restart VS Code
3. Check the "Dev Hub MCP" output channel for errors

### Too Many Todos Created

**Problem**: Agent creates too many todos

**Solutions**:
1. Make the AI prompt more specific
2. Add filtering parameters to the tool
3. Increase the update interval
4. Disable tools you don't need

### AI Not Working

**Problem**: Todos are created but without AI analysis

**Solutions**:
1. Check GitHub Copilot is active
2. Enable AI in settings: `devProductivityHub.ai.enabled: true`
3. Grant permission when prompted

## Advanced: Creating Custom Prompts

The AI prompt is crucial for getting useful todos. Here's a template:

```
Analyze this [SOURCE] data and create todos for [CRITERIA].

Focus on:
- [Specific condition 1]
- [Specific condition 2]

For each todo:
- [What to include in title]
- [What to include in description]
- [Priority rules]

Ignore:
- [What to skip]
```

**Example:**
```
Analyze this Sentry data and create todos for errors affecting >10 users.

Focus on:
- Errors in production environment
- Errors that started in the last 7 days
- Errors with "critical" or "high" severity

For each todo:
- Title should include error type and affected component
- Description should include stack trace and user impact
- Priority "high" if >100 users affected, otherwise "medium"

Ignore:
- Development/staging errors
- Known issues already being tracked
- Errors with <5 occurrences
```

## Next Steps

- Configure your first MCP tool
- Test it to see the results
- Refine the prompt based on output
- Enable more tools as needed
- Enjoy automated todo creation!
