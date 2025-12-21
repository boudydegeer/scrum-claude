---
name: blocker-escalate
description: Detect and escalate blocked tasks. Notifies human when tasks are stuck beyond threshold. Use for proactive blocker management.
---

# Blocker Escalation Skill

## Overview

Proactively detect stuck tasks and escalate to human attention. Prevents blockers from silently derailing the sprint.

## When to Use

- Task in "In Progress" for > threshold time
- Task explicitly marked as blocked
- Agent reports being stuck
- Dependencies not met

## Detection Rules

| Condition | Threshold | Action |
|-----------|-----------|--------|
| In Progress too long | > 4 hours (configurable) | Alert |
| Explicitly blocked | Immediate | Add to blockers list |
| Failed 3+ attempts | After 3rd failure | Escalate |
| Missing dependency | When detected | Alert and suggest |

## Escalation Process

### Step 1: Detect Blocker
```
Check task status:
- Time in current state
- Failure count
- Dependency status
- Agent stuck reports
```

### Step 2: Categorize
```
Categories:
- EXTERNAL: Waiting on external team/resource
- TECHNICAL: Technical issue blocking progress
- REQUIREMENT: Missing or unclear requirements
- DEPENDENCY: Blocked by another task
```

### Step 3: Calculate Impact
```
Impact assessment:
- Points at risk
- Dependent tasks affected
- Sprint completion risk
```

### Step 4: Escalate
**Use approval-request skill with type: "stuck"**

```
🚧 BLOCKER ESCALATION

Task: #XX - [title]
Category: [category]
Duration: X hours blocked
Impact: Y points at risk, Z dependent tasks

Context:
[What was attempted]
[Why it's blocked]
[What's needed to unblock]

Options:
[A] Assist - Human provides guidance
[R] Reassign - Assign to different agent/approach
[S] Skip - Move to backlog, adjust scope
[D] Defer - Wait, check again later
```

### Step 5: Log and Track
```
Log escalation to .scrum-claude-blockers.json:
{
  "issueNumber": 45,
  "escalatedAt": "2025-12-21T10:00:00Z",
  "category": "external",
  "resolution": null,
  "resolvedAt": null
}
```

## Auto-Resolution Detection

Monitor for resolution:
```
IF blocked issue moves to different status:
  → Mark blocker as resolved
  → Log resolution time
  → Update metrics
```

## Configuration

In `.scrum-claude.json`:
```json
{
  "blockers": {
    "autoEscalateAfterHours": 4,
    "checkIntervalMinutes": 30,
    "impactThresholdPoints": 5
  }
}
```

## Integration

Called by:
- `execute-sprint-flow` (during execution)
- MCP Server (on detected changes)
- `/agile:blockers` command

Uses:
- `approval-request` skill
- `comment-issue` skill
- MCP tools for state
