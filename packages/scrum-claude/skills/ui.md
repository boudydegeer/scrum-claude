# UI: Launch Local Web Interface

Launch the Scrum Claude web interface to visualize and manage your project's issues and sprints.

## Usage

```
/agile:ui
```

## What It Does

1. Starts a local Express server on port 3847 (configurable via --port)
2. Opens a Vue 3 web application in your default browser
3. Provides real-time sync with your local YAML files via WebSocket

## Features

- **Kanban Board**: Drag & drop issues between columns (To Do, In Progress, In Review, Done)
- **Backlog View**: Sortable table with bulk actions and filtering
- **Sprint Management**: Create, start, and complete sprints with progress tracking
- **Issue Management**: Create, edit, and delete issues with markdown support
- **Dark Mode**: Toggle between light and dark themes
- **Real-time Updates**: Changes sync automatically when files are modified

## Options

| Option | Description | Default |
|--------|-------------|---------|
| `--port, -p` | Server port | 3847 |
| `--no-open` | Don't open browser | false |

## Examples

```bash
# Launch with default settings
scrum-claude ui

# Use a different port
scrum-claude ui --port 8080

# Start without opening browser
scrum-claude ui --no-open
```

## Requirements

- Node.js 18+
- A valid .scrum/ directory with issues and sprints

## Notes

- The server watches for file changes and updates the UI in real-time
- All changes made in the UI are written directly to YAML files
- Works with existing GitHub Projects sync - changes will be synced on next push
