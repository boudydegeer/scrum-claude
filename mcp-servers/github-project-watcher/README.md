# GitHub Project Watcher MCP Server

An MCP (Model Context Protocol) server that monitors GitHub Projects (V2) and provides real-time board state, event tracking, and sprint metrics to Claude Code.

## Features

- **Real-time Polling**: Monitors GitHub Projects for changes every 30 seconds (configurable)
- **Event Detection**: Tracks issue movements, status changes, and updates
- **Sprint Metrics**: Calculates velocity and provides sprint statistics
- **State Persistence**: Maintains state across restarts for reliable event tracking
- **MCP Integration**: Exposes tools that Claude Code can use directly

## Installation

```bash
cd mcp-servers/github-project-watcher
npm install
npm run build
```

## Configuration

The server is configured through environment variables:

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `GITHUB_TOKEN` | Yes | - | GitHub personal access token with `project` and `read:org` scopes |
| `PROJECT_NUMBER` | No | `1` | The GitHub Project number |
| `PROJECT_OWNER` | No | `@me` | Owner of the project (username or org name) |
| `PROJECT_OWNER_TYPE` | No | `user` | Type of owner: `user` or `organization` |
| `POLL_INTERVAL_SECONDS` | No | `30` | How often to poll for changes |
| `STATE_FILE_PATH` | No | `.scrum-claude-mcp-state.json` | Path to persist state |

## Usage with Claude Code

Add to your Claude Code MCP configuration (`~/.claude/mcp_settings.json`):

### Option A: With npx (recommended)

```json
{
  "mcpServers": {
    "github-project-watcher": {
      "command": "npx",
      "args": ["github-project-watcher-mcp"],
      "env": {
        "GITHUB_TOKEN": "${GITHUB_TOKEN}",
        "PROJECT_NUMBER": "1",
        "PROJECT_OWNER": "@me"
      }
    }
  }
}
```

### Option B: From source (development)

```json
{
  "mcpServers": {
    "github-project-watcher": {
      "command": "node",
      "args": ["./path/to/scrum-claude/mcp-servers/github-project-watcher/dist/index.js"],
      "env": {
        "GITHUB_TOKEN": "ghp_your_token_here",
        "PROJECT_NUMBER": "1",
        "PROJECT_OWNER": "your-username",
        "PROJECT_OWNER_TYPE": "user"
      }
    }
  }
}
```

## Available Tools

### `get_board_state`
Returns the current state of the GitHub Project board with all issues and their statuses.

### `get_pending_events`
Returns unprocessed events (issue movements, updates, etc.) since last acknowledgment.

### `mark_events_processed`
Marks events as processed after Claude has handled them.

**Parameters:**
- `eventIds` (string[]): Array of event IDs to mark as processed

### `get_sprint_metrics`
Returns velocity and statistics for the current sprint.

### `force_poll`
Triggers an immediate poll of the GitHub Project, bypassing the regular interval.

## Development

```bash
# Install dependencies
npm install

# Build TypeScript
npm run build

# Run in development mode
npm run dev

# Type checking
npm run typecheck
```

## Architecture

```
src/
  index.ts      # MCP server entry point
  types.ts      # TypeScript interfaces
  github.ts     # GitHub GraphQL API client
  state.ts      # State management and persistence
  poller.ts     # Background polling logic
  tools.ts      # MCP tool definitions
```

## GitHub Token Scopes

Your GitHub Personal Access Token needs the following scopes:
- `project` - Read access to projects
- `read:org` - Read access to organization (if using org projects)
- `repo` - Read access to repositories (for issue details)

## License

MIT
