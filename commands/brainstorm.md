---
allowed-tools: Read, Write, Edit, Bash(gh:*), Bash(git:*)
description: Refine feature ideas into detailed Epics with implementation tasks through collaborative dialogue
argument-hint: [feature-idea]
---

# Brainstorm: $ARGUMENTS

## Overview
This command helps you transform a rough feature idea into a well-defined Epic with implementation tasks.

## Prerequisites
Check configuration:
!`cat .scrum-claude.json 2>/dev/null || echo "Warning: GitHub Projects not configured. Run /agile:setup for full integration."`

## Process

### Step 1: Execute Brainstorm Skill
**Use the brainstorm skill to refine this idea.**

The skill will:
1. Ask clarifying questions one at a time
2. Consult relevant agents (Tech Lead, Security, DevOps, QA) based on the feature
3. Create a structured Epic in GitHub

### Step 2: Checkpoint
After the Epic is created, ask:
> "Epic created. Would you like to generate the implementation plan with granular sub-tasks?"

### Step 3: Execute Write-Plan (if requested)
**If user confirms, use the write-plan skill to generate implementation tasks.**

The skill will:
1. Analyze the Epic's technical requirements
2. Generate TDD-style tasks (15-30 min each)
3. Create sub-issues linked to the Epic

## Output
- Epic issue in GitHub with full design documentation
- (Optional) Sub-issues with granular implementation tasks

## Examples
```
/agile:brainstorm "Add push notification system"
/agile:brainstorm "Implement OAuth2 authentication"
/agile:brainstorm "Create dashboard for analytics"
```
