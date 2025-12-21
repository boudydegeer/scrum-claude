---
allowed-tools: Read, Bash(git:*)
description: Generate daily standup report - what was done, what's next, blockers
---

# Daily Standup Report

## Context
- Changes since yesterday: !`git log --since='24 hours ago' --oneline --all`
- Current branch: !`git branch --show-current`
- Git status: !`git status`

## Generate Report

### 1. Yesterday (Completed)
- List completed tasks based on commits
- Merged PRs
- Closed issues

### 2. Today (Planned)
- Current work in progress
- Next priorities from backlog

### 3. Blockers
- Failing tests
- Merge conflicts
- Technical blockers
- Dependencies on other work

### 4. Metrics
- Code coverage trend
- Test pass rate
- Open PR count
