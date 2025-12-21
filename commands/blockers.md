---
allowed-tools: Read, Bash(gh:*)
description: List, manage, and escalate current blockers
argument-hint: [--resolve #issue] [--escalate #issue]
---

# Blockers Management

## Overview

View and manage blockers affecting sprint progress. Escalate blockers that need human intervention.

## Prerequisites
!`cat .scrum-claude.json 2>/dev/null || echo "ERROR: Run /agile:setup first"`

## Options

| Option | Description |
|--------|-------------|
| `--resolve #N` | Mark blocker as resolved |
| `--escalate #N` | Escalate blocker for human attention |
| `--add #N "reason"` | Add blocker to an issue |

## Process

### Step 1: Get Current Blockers
Query issues with blocker status or label:

```bash
gh issue list --label "blocked" --json number,title,body,labels,updatedAt
```

### Step 2: Display Blockers
```
┌─────────────────────────────────────────────────────────┐
│  🚧 ACTIVE BLOCKERS                                     │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  HIGH PRIORITY:                                         │
│  ──────────────                                         │
│  🔴 #45 - Auth middleware                               │
│     Blocked by: Waiting for API keys from DevOps        │
│     Duration: 6 hours                                   │
│     Impact: Blocks #46, #47                             │
│     Action: [E]scalate [R]esolve [S]kip                 │
│                                                         │
│  MEDIUM PRIORITY:                                       │
│  ────────────────                                       │
│  🟡 #52 - Database migration                            │
│     Blocked by: Schema review pending                   │
│     Duration: 2 hours                                   │
│     Impact: None                                        │
│     Action: [E]scalate [R]esolve [S]kip                 │
│                                                         │
├─────────────────────────────────────────────────────────┤
│  Summary: 2 blockers | Sprint impact: 5 pts at risk    │
└─────────────────────────────────────────────────────────┘
```

### Step 3: Blocker Actions

**Escalate:**
```
Use approval-request skill with type: "stuck"
Notify human with blocker context
```

**Resolve:**
```
1. Remove "blocked" label
2. Add resolution comment
3. Move issue back to "In Progress"
```

**Skip:**
```
1. Move issue to backlog
2. Comment with skip reason
3. Adjust sprint scope
```

### Step 4: Blocker Analysis
```
Blocker Patterns (last 30 days):
  • External dependencies: 45%
  • Missing requirements: 30%
  • Technical issues: 25%

Recommendation: Improve dependency tracking in refinement
```
