# Execute Sprint Flow

Main execution loop for autonomous sprint work. The Scrum Master orchestrates this flow, assigning tasks to agents and managing the sprint backlog.

## Overview

This flow enables "Human-On-The-Loop" execution where:
- Agents work autonomously on assigned tasks
- Human supervises via dashboard and alerts
- Checkpoints pause for human approval when needed

## Prerequisites

- Sprint planned with `/agile:sprint-planning`
- Tasks in "Todo" status in GitHub Projects
- MCP Server running for real-time sync

## Flow Diagram

```
┌─────────────────────────────────────────────────────────┐
│                   START EXECUTION                        │
└─────────────────────────────────────────────────────────┘
                          │
                          ▼
              ┌───────────────────────┐
              │  Get next task from   │
              │  "Todo" by priority   │
              └───────────────────────┘
                          │
                          ▼
              ┌───────────────────────┐
              │  Assign to Developer  │
              │  Move to "In Progress"│
              └───────────────────────┘
                          │
                          ▼
              ┌───────────────────────┐
              │  Execute task         │
              │  (execute-task skill) │
              └───────────────────────┘
                          │
            ┌─────────────┴─────────────┐
            ▼                           ▼
     ┌─────────────┐             ┌─────────────┐
     │  SUCCESS    │             │  BLOCKED    │
     └─────────────┘             └─────────────┘
            │                           │
            ▼                           ▼
     ┌─────────────┐             ┌─────────────────┐
     │ Quality Gate│             │ Request Approval│
     └─────────────┘             │ (stuck type)    │
            │                    └─────────────────┘
      ┌─────┴─────┐                     │
      ▼           ▼               ┌─────┴─────┐
   ┌──────┐   ┌──────┐            ▼           ▼
   │ PASS │   │ FAIL │       ┌────────┐  ┌────────┐
   └──────┘   └──────┘       │APPROVED│  │REJECTED│
      │           │          └────────┘  └────────┘
      │           ▼               │           │
      │    ┌──────────────┐       │           ▼
      │    │Retry (max 3) │       │     ┌──────────┐
      │    └──────────────┘       │     │Skip task │
      │           │               │     └──────────┘
      │     ┌─────┴─────┐         │           │
      │     ▼           ▼         │           │
      │  ┌──────┐  ┌────────┐     │           │
      │  │ PASS │  │Override│     │           │
      │  └──────┘  │Request │     │           │
      │     │      └────────┘     │           │
      │     │           │         │           │
      └─────┴───────────┴─────────┴───────────┘
                          │
                          ▼
              ┌───────────────────────┐
              │  Move to "Done"       │
              │  Update velocity      │
              └───────────────────────┘
                          │
                          ▼
              ┌───────────────────────┐
              │  More tasks in Todo?  │
              └───────────────────────┘
                    │           │
                   YES          NO
                    │           │
                    ▼           ▼
              ┌─────────┐  ┌─────────────┐
              │  LOOP   │  │ Sprint Done │
              └─────────┘  └─────────────┘
```

## Execution Steps

### Step 1: Initialize
```
1. Sync with GitHub Projects (MCP: sync_board)
2. Get velocity data for capacity check
3. Display current sprint status
```

### Step 2: Get Next Task
```
1. Query tasks in "Todo" status
2. Sort by priority (Critical > High > Medium > Low)
3. Check dependencies (skip if blocked by unfinished task)
4. Select top priority unblocked task
```

### Step 3: Assign and Execute
```
1. Announce: "Starting task #X: [title]"
2. Move issue to "In Progress" (move-issue skill)
3. Execute task (execute-task skill)
4. Track time spent
```

### Step 4: Handle Result

**On Success:**
```
1. Run quality gate (quality-gate skill)
2. If pass: Create PR, move to "In Review"
3. If fail: Retry up to 3 times
4. If still fail: Request override approval
```

**On Blocked:**
```
1. Log blocker reason
2. Request approval (stuck type)
3. If approved: Human assists or provides direction
4. If rejected: Skip task, move back to backlog
```

### Step 5: Continue or Complete
```
IF more tasks in "Todo":
  → Continue to next task

IF no more tasks:
  → Sprint execution complete
  → Show summary
  → Prompt for /agile:retrospective
```

## Checkpoints

| Checkpoint | Trigger | Required Action |
|------------|---------|-----------------|
| Security change | Files in auth/security modified | Approve merge |
| Architecture | New pattern/structure introduced | Approve design |
| Stuck | Task blocked > 2 hours | Provide direction |
| Quality override | Tests fail after retries | Approve bypass |

## Human Interventions

### View Progress
```
/agile:status
```

### Pause Execution
```
Ctrl+C or /agile:pause
```

### Redirect Priority
```
/agile:execute --task #specific-number
```

### Skip Current
```
/agile:skip
```

## Metrics Collected

- Tasks completed per session
- Time per task (actual vs estimated)
- Quality gate pass rate
- Human interventions count
- Blockers encountered

## Integration

Invoked by:
- `/agile:execute` command

Uses:
- `execute-task` skill
- `quality-gate` skill
- `approval-request` skill
- `move-issue` skill
- `comment-issue` skill
- MCP Server tools
