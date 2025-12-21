# Human Approval Flow

Standard flow for requesting and handling human approvals at critical checkpoints. Central mechanism for Human-On-The-Loop supervision.

## Overview

This flow standardizes how agents request human decisions. It ensures:
- Clear context presentation
- Consistent options
- Decision logging
- Proper handoff back to automation

## When This Flow Triggers

| Checkpoint | Trigger Condition |
|------------|-------------------|
| Design | New feature design completed |
| Security | Auth/security code modified |
| Architecture | New patterns introduced |
| Merge | PR ready with significant changes |
| Deploy | Production deployment ready |
| Stuck | Agent blocked > threshold |
| Override | Quality gate failed, need bypass |

## Flow Diagram

```
┌─────────────────────────────────────────────────────────┐
│                   TRIGGER EVENT                         │
│         (checkpoint reached in execution)               │
└─────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────┐
│              GATHER CONTEXT                             │
│  • What happened                                        │
│  • What needs decision                                  │
│  • Risk assessment                                      │
│  • Available options                                    │
└─────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────┐
│              PRESENT TO HUMAN                           │
│  (use approval-request skill)                           │
└─────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────┐
│              WAIT FOR RESPONSE                          │
│  (with configured timeout)                              │
└─────────────────────────────────────────────────────────┘
                          │
        ┌─────────────────┼─────────────────┐
        ▼                 ▼                 ▼
   ┌─────────┐      ┌──────────┐      ┌─────────┐
   │ APPROVE │      │  REJECT  │      │  DEFER  │
   └─────────┘      └──────────┘      └─────────┘
        │                 │                 │
        ▼                 ▼                 ▼
   ┌─────────┐      ┌──────────┐      ┌─────────┐
   │  Log &  │      │  Log &   │      │ Log &   │
   │Continue │      │  Stop    │      │ Pause   │
   └─────────┘      └──────────┘      └─────────┘
```

## Context Gathering

For each checkpoint type, gather specific context:

### Design Checkpoint
```
- Feature name and description
- Technical approach summary
- Agent consultations (Tech Lead, Security, etc.)
- Estimated effort
- Risks identified
```

### Security Checkpoint
```
- Files modified (auth, security, sensitive)
- Type of changes
- Security agent assessment
- Potential vulnerabilities
- Mitigation measures
```

### Merge Checkpoint
```
- PR number and title
- Files changed summary
- Test results
- Code review status
- Breaking changes (if any)
```

### Deploy Checkpoint
```
- Version being deployed
- Changes since last deploy
- Staging verification status
- Rollback plan
- Monitoring in place
```

### Stuck Checkpoint
```
- Task that is blocked
- Duration of block
- What was attempted
- Suggested resolutions
- Impact on sprint
```

## Presentation Format

**Use approval-request skill with structured format:**

```
┌─────────────────────────────────────────────────────────┐
│  🛑 APPROVAL REQUIRED: [TYPE]                           │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  📋 Summary                                             │
│  [One-line description of what needs approval]          │
│                                                         │
│  📝 Context                                             │
│  [2-3 bullet points of relevant details]                │
│                                                         │
│  ⚠️ Risk Level: [Low/Medium/High]                       │
│  [Brief explanation of risk]                            │
│                                                         │
│  🔗 References                                          │
│  [Links to PR, issue, staging URL, etc.]                │
│                                                         │
├─────────────────────────────────────────────────────────┤
│  Options:                                               │
│  [A] Approve - [what happens if approved]               │
│  [R] Reject  - [what happens if rejected]               │
│  [M] Modify  - [approve with changes]                   │
│  [D] Defer   - [pause for later decision]               │
│  [I] Inspect - [show more details]                      │
└─────────────────────────────────────────────────────────┘
```

## Decision Handling

### On Approve
```
1. Log decision with timestamp
2. Record approver context
3. Continue with approved action
4. Update task/issue status
```

### On Reject
```
1. Log decision with reason
2. Stop current action
3. Notify relevant agents
4. Update task status (blocked/cancelled)
```

### On Modify
```
1. Log original + modifications
2. Apply modifications to plan
3. Continue with modified action
4. Track modifications for audit
```

### On Defer
```
1. Log deferral
2. Pause current execution
3. Set reminder if timeout configured
4. Wait for explicit resume
```

### On Inspect
```
1. Show detailed information
2. Re-present approval request
3. Wait for new decision
```

## Decision Logging

All decisions logged to `.scrum-claude-decisions.json`:

```json
{
  "decisions": [
    {
      "id": "dec_001",
      "type": "deploy",
      "timestamp": "2025-12-21T15:30:00Z",
      "context": {
        "version": "v2.0.0",
        "changes": 15,
        "pr": "#89"
      },
      "decision": "approve",
      "reason": "Staging verified, all tests passing",
      "duration": "2m 30s"
    }
  ]
}
```

## Timeout Handling

| Type | Default Timeout | On Timeout Action |
|------|-----------------|-------------------|
| Design | 24 hours | Reminder, then pause |
| Security | 1 hour | Alert, block action |
| Merge | 4 hours | Reminder, then pause |
| Deploy | 30 minutes | Abort deployment |
| Stuck | 4 hours | Auto-escalate |
| Override | 2 hours | Reject (safe default) |

## Integration Points

**Triggers from:**
- `execute-sprint-flow` workflow
- `execute-task` skill
- `quality-gate` skill
- `release-pipeline-flow` workflow

**Uses:**
- `approval-request` skill (presentation)
- `comment-issue` skill (logging to GitHub)

## Best Practices

1. **Be concise** - Human time is valuable
2. **Lead with recommendation** - "I recommend approving because..."
3. **Make risks clear** - Don't hide concerns
4. **Provide escape hatches** - Always offer Defer option
5. **Log everything** - Audit trail is important
