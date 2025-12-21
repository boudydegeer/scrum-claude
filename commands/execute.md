---
allowed-tools: Read, Write, Edit, Bash(git:*), Bash(gh:*), Bash(npm:*), Bash(pytest:*)
description: Execute sprint tasks autonomously with human checkpoints. Agents implement, test, and create PRs while you supervise.
argument-hint: [--max-tasks N] [--task #number]
---

# Execute Sprint

## Overview

Start autonomous execution of sprint tasks. The Scrum Master will:
1. Pick the next highest-priority task from "Todo"
2. Assign to Developer agent
3. Implement using TDD (execute-task skill)
4. Run quality gates
5. Create PR
6. Move to next task

You supervise and approve at checkpoints.

## Prerequisites
Check configuration and sync:
!`cat .scrum-claude.json 2>/dev/null || echo "ERROR: Run /agile:setup first"`

## Options

| Option | Description |
|--------|-------------|
| `--max-tasks N` | Stop after N tasks (default: unlimited) |
| `--task #number` | Execute specific task only |
| `--skip-quality-gate` | Skip quality checks (requires reason) |
| `--pause-between` | Pause for approval between each task |

## Execution Mode

**Follow the execute-sprint-flow workflow:**

### Autonomous Mode (Default)
```
Agents work continuously on tasks.
You receive alerts for:
  - Checkpoints requiring approval
  - Blockers that need resolution
  - Quality gate failures after retries
```

### Supervised Mode (--pause-between)
```
After each task:
  - Show summary of what was done
  - Ask: "Continue to next task?"
  - Wait for your approval
```

## Process

### Step 1: Sync and Display Status
```
🔄 Syncing with GitHub Projects...
📊 Sprint Status: X tasks in Todo, Y in progress
🎯 Starting execution...
```

### Step 2: Task Loop
```
FOR each task in priority order:

  📋 Task #XX: [title]
     Priority: High
     Estimate: 3 pts

  🚀 Assigning to Developer agent...

  [Developer implements using execute-task skill]

  ✅ Implementation complete
  🔍 Running quality gates...

  [Quality gate results]

  📝 Creating PR #YY
  ✅ Task complete, moved to "In Review"

  ─────────────────────────────────
  Continue to next task...
```

### Step 3: Checkpoints
When a checkpoint is triggered:
```
🛑 CHECKPOINT: [type]

[Context and details]

Options:
[A] Approve  [R] Reject  [M] Modify  [D] Defer

Your choice: _
```

### Step 4: Completion
```
✅ Execution session complete

Summary:
  Tasks completed: X
  PRs created: #YY, #ZZ
  Time elapsed: Xh Ym

Next steps:
  • Review PRs at github.com/...
  • Run /agile:status to see progress
  • Run /agile:retrospective at sprint end
```

## Intervention Commands

During execution, you can:
- `Ctrl+C` - Pause execution
- `/agile:status` - Check progress
- `/agile:skip` - Skip current task
- `/agile:blockers` - View blockers

## Error Handling

| Situation | Action |
|-----------|--------|
| Task blocked | Request approval, skip or resolve |
| Tests fail 3x | Request override approval |
| Security issue | Stop, request security approval |
| Agent stuck | Escalate to human |

## Output

Session log saved to `.scrum-claude-session.log`
