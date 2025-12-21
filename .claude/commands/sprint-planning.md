---
allowed-tools: Read, Grep, Glob, Bash(git:*)
description: Facilitate sprint planning session - analyze backlog, estimate work, plan sprint
argument-hint: [sprint-number]
---

# Sprint Planning for Sprint $ARGUMENTS

## Context
- Recent commits: !`git log --oneline -20`
- Current branch: !`git branch --show-current`
- Open issues/PRs: !`gh issue list --limit 20`

## Your Tasks

1. **Review Backlog**
   - Analyze pending issues and features
   - Group by priority and dependencies

2. **Capacity Planning**
   - Review team velocity from previous sprints
   - Consider available capacity

3. **Sprint Goal**
   - Propose a clear, achievable sprint goal
   - Align with product roadmap

4. **Task Breakdown**
   - Break features into implementable tasks
   - Estimate complexity (S/M/L/XL)
   - Identify dependencies

5. **Output**
   Generate sprint plan in markdown:
   - Sprint goal
   - Selected user stories with estimates
   - Task breakdown
   - Risk assessment
