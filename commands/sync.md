---
allowed-tools: Read, Bash(gh:*)
description: Force synchronization with GitHub Projects
---

# Sync with GitHub Projects

## Process

### Step 1: Force Sync
**Use MCP tool `sync_board` to fetch latest state from GitHub.**

Display results:
```
🔄 Syncing with GitHub Projects...

✅ Sync complete
   Last polled: [timestamp]
   Issues found: X
   New events: Y
```

### Step 2: Show Events (if any)
If new events were detected during sync:
```
📬 Changes detected:
  • [event type]: Issue #XX - Title
```

### Step 3: Mark Events Processed (optional)
Ask user: "Mark these events as processed?"
- If yes: Use MCP tool `mark_events_processed` with `markAll: true`
- If no: Events remain pending for next status check

## Quick Sync
For a quick sync without interaction, the MCP server polls automatically based on `mcp.pollIntervalSeconds` (default: 30 seconds).
