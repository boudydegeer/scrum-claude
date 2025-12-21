---
allowed-tools: Read, Bash(gh:*)
description: Show dashboard of current sprint status, progress, and blockers
---

# Sprint Status Dashboard

## Prerequisites
Check MCP server is available and configured:
!`cat .scrum-claude.json 2>/dev/null || echo "Warning: Run /agile:setup first"`

## Process

### Step 1: Get Board State
**Use MCP tool `get_board_state` to fetch current project state.**

Display the results in a dashboard format:

```
┌─────────────────────────────────────────────────────────┐
│  SPRINT STATUS                                          │
├─────────────────────────────────────────────────────────┤
│  Last synced: [timestamp]                               │
│                                                         │
│  Progress: ████████░░░░░░░░░░░░  XX% (X/Y pts)         │
│                                                         │
│  By Status:                                             │
│  🟢 Done: X issues                                      │
│  🔵 In Progress: X issues                               │
│  ⚪ Todo: X issues                                      │
│  🔴 Blocked: X issues                                   │
│                                                         │
│  Issues In Progress:                                    │
│  • #XX - Title (Assignee)                              │
│  • #XX - Title (Assignee)                              │
│                                                         │
│  Blockers:                                              │
│  ⚠️  #XX - Title (blocked for Xh)                       │
└─────────────────────────────────────────────────────────┘
```

### Step 2: Check Pending Events
**Use MCP tool `get_pending_events` to see recent changes.**

If there are pending events, display:
```
📬 X new events since last check:
  • Issue #XX moved from "Todo" to "In Progress"
  • Issue #XX created: "Title"
```

### Step 3: Get Velocity
**Use MCP tool `get_velocity_data` to show capacity info.**

Display:
```
📊 Velocity: X pts/sprint (avg of last Y sprints)
```

## Output Summary
Provide a brief summary of sprint health:
- On track / At risk / Behind
- Key blockers to address
- Recommended actions
