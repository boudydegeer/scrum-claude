---
allowed-tools: Read, Bash(gh:*)
description: Collaborative estimation session with agents (planning poker style)
argument-hint: [#issue-number] [--batch]
---

# Estimation Session

## Overview

Run a collaborative estimation session where agents provide estimates and reach consensus. Similar to planning poker but with AI agents.

## Prerequisites
!`cat .scrum-claude.json 2>/dev/null || echo "ERROR: Run /agile:setup first"`

## Options

| Option | Description |
|--------|-------------|
| `#issue-number` | Estimate specific issue |
| `--batch` | Estimate all unestimated issues |
| `--re-estimate` | Re-estimate already estimated issues |

## Process

### Step 1: Load Issue
```
📋 Issue #45: Implement user authentication

Description:
[Issue body from GitHub]

Acceptance Criteria:
- [ ] Users can register
- [ ] Users can login
- [ ] Password reset flow
```

### Step 2: Agent Estimates
```
🎯 Gathering estimates...

Tech Lead:     5 pts - "Standard auth flow, JWT implementation"
QA Tester:     5 pts - "Multiple test scenarios needed"
DevOps:        3 pts - "No special infra requirements"
Security:      8 pts - "Auth requires careful security review"
```

### Step 3: Discuss Variance
If estimates differ by > 2 pts:
```
⚠️ Variance detected (3-8 pts)

Security Agent's concerns:
"Authentication touches sensitive data. Need:
 - Password hashing review
 - Token expiration
 - Rate limiting
 - Audit logging"

Tech Lead response:
"Good points. Revising to 8 pts including security review."

QA Tester:
"Agreed, more test scenarios for security. 8 pts."
```

### Step 4: Consensus
```
✅ Consensus reached: 8 pts

Breakdown:
  - Implementation: 3 pts
  - Security review: 2 pts
  - Testing: 2 pts
  - Documentation: 1 pt

Update issue with estimate? [Y/n]: _
```

### Step 5: Update GitHub
```
gh issue edit 45 --add-label "estimate:8"
```

## Batch Mode

With `--batch`:
```
📋 Unestimated issues in backlog: 5

1/5: #45 - User authentication
     Consensus: 8 pts ✅

2/5: #46 - Password reset
     Consensus: 3 pts ✅

3/5: #47 - Email notifications
     Consensus: 5 pts ✅

...

Summary:
  Issues estimated: 5
  Total points: 24
  Average: 4.8 pts/issue
```

## Fibonacci Scale

Estimates use modified Fibonacci:
```
1  - Trivial (< 1 hour)
2  - Simple (1-2 hours)
3  - Small (half day)
5  - Medium (1 day)
8  - Large (2-3 days)
13 - Very Large (1 week)
21 - Epic (break down further)
```
