---
allowed-tools: Read, Bash(git:*)
description: Generate sprint retrospective insights
argument-hint: [sprint-number]
---

# Sprint Retrospective: Sprint $ARGUMENTS

## Data Collection

### Metrics
!`git log --since='2 weeks ago' --oneline --all | wc -l` commits
!`git log --since='2 weeks ago' --author="$(git config user.name)" --oneline | wc -l` my commits

### What Went Well :tada:
- Analyze positive outcomes
- Successful deliveries
- Team achievements

### What Didn't Go Well :disappointed:
- Missed deadlines
- Bugs introduced
- Technical debt accumulated

### Action Items :dart:
- Concrete improvements
- Process changes
- Tool adoption

### Insights
- Velocity trend
- Code quality metrics
- Test coverage changes
