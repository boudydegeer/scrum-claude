---
name: approval-request
description: Request human approval at critical checkpoints. Formats decision context clearly, presents options, logs the decision. Use when autonomous execution requires human oversight.
---

# Approval Request Skill

## Overview

Pause autonomous execution to request human decision at critical points. This is the core mechanism for "Human-On-The-Loop" supervision.

## When to Use

| Checkpoint Type | Trigger |
|-----------------|---------|
| `design` | New feature design completed |
| `merge` | PR ready with significant changes |
| `security` | Security-sensitive code detected |
| `architecture` | Architectural decision needed |
| `stuck` | Agent blocked > threshold time |
| `deploy` | Production deployment ready |
| `override` | Quality gate failed, need bypass |

## Request Format

```
┌─────────────────────────────────────────────────────────┐
│  🛑 APPROVAL REQUIRED: [type]                           │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  Context:                                               │
│  [Clear description of what needs approval]             │
│                                                         │
│  Details:                                               │
│  • [Relevant detail 1]                                  │
│  • [Relevant detail 2]                                  │
│  • [Relevant detail 3]                                  │
│                                                         │
│  Risk Assessment:                                       │
│  [Low/Medium/High] - [Why]                              │
│                                                         │
├─────────────────────────────────────────────────────────┤
│  Options:                                               │
│                                                         │
│  [A] Approve - Continue with proposed action            │
│  [R] Reject  - Stop and do not proceed                  │
│  [M] Modify  - Approve with changes (specify)           │
│  [D] Defer   - Pause, decide later                      │
│  [I] Inspect - Show more details before deciding        │
│                                                         │
└─────────────────────────────────────────────────────────┘

Your choice: _
```

## Approval Types

### Design Approval
```
Context: Feature design completed by brainstorm skill
Details: Architecture, components, estimated effort
Risk: Impact on codebase structure
```

### Merge Approval
```
Context: PR ready for merge
Details: Files changed, test results, review status
Risk: Changes to critical paths (auth, payments, etc.)
```

### Security Approval
```
Context: Security-sensitive changes detected
Details: Files modified, type of sensitive data
Risk: Potential vulnerabilities or exposure
```

### Architecture Approval
```
Context: Decision affects system architecture
Details: Options considered, recommended approach
Risk: Long-term maintainability
```

### Stuck Approval
```
Context: Agent blocked on task for > X hours
Details: What was attempted, where stuck
Risk: Sprint timeline impact
Options: [A]ssist, [R]eassign, [S]kip, [D]efer
```

### Deploy Approval
```
Context: Production deployment ready
Details: Changes included, rollback plan
Risk: Production stability
```

### Override Approval
```
Context: Quality gate failed, requesting bypass
Details: What failed, why bypass needed
Risk: Technical debt, potential bugs
```

## Decision Logging

All decisions are logged:

```json
{
  "timestamp": "2025-12-21T15:30:00Z",
  "type": "merge",
  "context": "PR #89: Add authentication middleware",
  "decision": "approve",
  "decidedBy": "human",
  "reason": "Reviewed code, tests pass",
  "taskId": "#45"
}
```

Logs stored in `.scrum-claude-decisions.json`

## Timeout Behavior

If no response within timeout:

| Type | Default Timeout | On Timeout |
|------|-----------------|------------|
| design | 24h | Remind, then pause |
| merge | 4h | Remind, then pause |
| security | 1h | Block, alert |
| deploy | 30m | Abort deployment |
| stuck | 4h | Auto-escalate |

## Integration

Called by:
- `execute-task` skill (on failures)
- `execute-sprint-flow` workflow (at checkpoints)
- `quality-gate` skill (on override request)
- Any agent when uncertain

## Response Handling

```
IF decision == "approve":
  → Log decision
  → Continue execution
  → Return {approved: true}

IF decision == "reject":
  → Log decision with reason
  → Stop current task
  → Return {approved: false, action: "stop"}

IF decision == "modify":
  → Log decision with modifications
  → Apply modifications
  → Continue execution
  → Return {approved: true, modified: true}

IF decision == "defer":
  → Log deferral
  → Pause task, mark as "Waiting"
  → Return {approved: false, action: "pause"}

IF decision == "inspect":
  → Show additional details
  → Re-prompt for decision
```
