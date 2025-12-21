---
allowed-tools: Read, Grep, Glob, Bash(gh:*)
description: Facilitate sprint planning session using GitHub Projects - only refined tasks can enter sprint
argument-hint: [sprint-number]
---

# Sprint Planning for Sprint $ARGUMENTS

## Prerequisites

Check configuration:
!`cat .scrum-claude.json 2>/dev/null || echo "ERROR: Run /agile:setup first"`

## Load GitHub Project Data

```bash
CONFIG=$(cat .scrum-claude.json)
PROJECT_NUM=$(echo "$CONFIG" | jq -r '.github.project.number')
OWNER=$(echo "$CONFIG" | jq -r '.github.project.owner')

# Fetch all project items
gh project item-list $PROJECT_NUM --owner "$OWNER" --format json --limit 100
```

## Check for Refined Tasks

**CRITICAL: Only refined tasks can enter a sprint.**

Filter for items that are:
- Marked as "refined" (has label or field)
- In Backlog or Todo status
- Not already in a sprint

**If no refined tasks found:**
```
⚠️ No refined tasks available for sprint planning.

You need to refine tasks before they can enter a sprint.
Starting refinement session...
```
→ Automatically initiate `/agile:refinement` flow

## Display Available Tasks

Show refined tasks with:
| # | Title | Priority | Estimate | Dependencies |
|---|-------|----------|----------|--------------|

Sort by Priority (High → Medium → Low).

## Capacity Planning

Ask user:
- "What's the team capacity for Sprint $ARGUMENTS? (story points or count)"
- Or use default from config (sprint.durationDays)

Calculate:
- Total available points
- Sum of selected item estimates

## Select Sprint Items

Suggest items based on:
1. Priority order
2. Capacity limits
3. Dependency order

Ask: "Include these items in Sprint $ARGUMENTS?"
- User can add/remove items

## Define Sprint Goal

Ask: "What is the goal for Sprint $ARGUMENTS?"

The goal should be:
- Clear and concise
- Achievable within the sprint
- Aligned with selected items

## Assign to Sprint

For each selected item:

1. Update Sprint field:
```bash
# Get Sprint field ID and set value
gh project item-edit --id <item-id> --project-id <project-id> \
  --field-id <sprint-field-id> --text "Sprint $ARGUMENTS"
```

2. Move to Todo (if in Backlog):
```bash
./scripts/gh-project-helper.sh move-item <issue-number> "Todo"
```

3. Add comment:
```bash
gh issue comment <number> --body "📅 Added to Sprint $ARGUMENTS"
```

## Sprint Summary

Output the sprint plan:

```
# Sprint $ARGUMENTS Plan

## Sprint Goal
[Goal statement]

## Selected Items
| # | Title | Estimate | Assignee |
|---|-------|----------|----------|
| #42 | Add auth | M | - |
| #43 | Dashboard | L | - |

## Metrics
- Total Items: X
- Total Points: Y
- Sprint Duration: Z days
- Start Date: [date]
- End Date: [date]

## Dependencies
- #43 depends on #42

## Risks
- [Identified risks]

---
Sprint planning complete. Run /agile:daily-standup for daily updates.
```

## Reference

See workflow: `/workflows/sprint-planning-flow.md`
