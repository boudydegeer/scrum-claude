---
allowed-tools: Read, Grep, Glob, Bash(git:*)
description: Comprehensive code review of recent changes
argument-hint: [branch-name]
---

# Code Review: $ARGUMENTS

## Context
- Git diff: !`git diff main...$ARGUMENTS`
- Files changed: !`git diff --name-only main...$ARGUMENTS`

## Review Process

**Use the code-reviewer subagent for this task**

1. Analyze all changed files
2. Apply the code review checklist
3. Run automated checks:
   - Linting
   - Tests
   - Type checking
   - Security scan

4. Provide structured feedback with priorities
5. Suggest improvements
6. Approve or request changes
