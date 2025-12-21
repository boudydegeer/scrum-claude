---
name: execute-task
description: Execute a single task autonomously using TDD methodology. Creates branch, implements with red-green-refactor, runs quality gates, and creates PR. Use when Scrum Master assigns a task for implementation.
---

# Execute Task Skill

## Overview

Autonomously execute a single task from the sprint backlog using Test-Driven Development. This skill orchestrates the full implementation cycle from branch creation to PR.

## Input

- Issue number (from GitHub Projects)
- OR task context from execute-sprint-flow

## Process

### Phase 1: Preparation

```
1. Read task details from GitHub issue
   gh issue view <number> --json title,body,labels

2. Understand requirements:
   - Acceptance criteria
   - Files to modify (from task body)
   - Expected behavior

3. Create feature branch
   git checkout -b feat/<issue-number>-<short-description>
```

### Phase 2: Implementation (TDD Cycle)

**Use the tdd-workflow skill for each component:**

```
FOR each component in task:

  RED Phase:
  1. Write failing test
  2. Run test → verify it fails
  3. Commit: "test: add test for <component>"

  GREEN Phase:
  1. Write minimal code to pass
  2. Run test → verify it passes
  3. Commit: "feat: implement <component>"

  REFACTOR Phase:
  1. Improve code quality (if needed)
  2. Run tests → verify still passing
  3. Commit: "refactor: clean up <component>"
```

### Phase 3: Quality Gate

**Use the quality-gate skill:**

```
1. Run full test suite
2. Check coverage threshold
3. Run linter
4. Run type checker
5. Run security scan

IF all pass → continue
IF any fail → attempt fix (max 3 retries)
IF still failing → request human approval
```

### Phase 4: Create PR

```
1. Push branch
   git push -u origin <branch>

2. Create PR with template
   gh pr create --title "feat: <task title>" --body "..."

3. Link to issue
   Closes #<issue-number>
```

### Phase 5: Update Status

```
1. Move issue to "In Review"
   Use move-issue skill

2. Comment on issue
   Use comment-issue skill with implementation summary
```

## Checkpoints (Request Human Approval)

**Use approval-request skill when:**

- Quality gate fails after 3 retries
- Task requires architectural decision not in spec
- Security-sensitive changes detected
- Estimated time exceeded by 2x

## Output

```
Task #<number> completed
   Branch: feat/<branch-name>
   PR: #<pr-number>
   Commits: <count>
   Tests: <passed>/<total>
   Coverage: <percent>%
```

## Error Handling

| Error | Action |
|-------|--------|
| Tests fail | Retry implementation (max 3) |
| Lint errors | Auto-fix with --fix flag |
| Type errors | Attempt fix, then escalate |
| Security issues | Stop and request approval |

## Integration

This skill is called by:
- `/agile:execute` command
- `execute-sprint-flow` workflow
- Scrum Master agent
