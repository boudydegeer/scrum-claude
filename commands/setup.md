---
allowed-tools: Read, Write, Bash(gh:*)
description: Interactive setup wizard to configure GitHub Projects integration
---

# GitHub Projects Setup Wizard

This wizard helps you configure the scrum-claude plugin to work with your GitHub Project.

## Step 1: Verify Authentication

First, let's check that you're authenticated with GitHub:

!`gh auth status`

If not authenticated, run `gh auth login` first.

## Step 2: Find Your Project

### For Personal Projects
```bash
gh project list --owner @me --format json
```

### For Organization Projects
Ask user: "What is your organization name?"
Then run:
```bash
gh project list --owner <org-name> --format json
```

## Step 3: Select Project

Display the list of projects and ask:
"Which project number would you like to use?"

## Step 4: Fetch Project Fields

Once project is selected:
```bash
gh project field-list <number> --owner <owner> --format json
```

Display the available fields and identify:
- Status field (and its options)
- Sprint/Iteration field
- Priority field
- Estimate field

## Step 5: Map Statuses

Show the Status field options and ask user to map them:
- Which status is your "Backlog"?
- Which status is your "Todo"?
- Which status is your "In Progress"?
- Which status is your "In Review"?
- Which status is your "Done"?

## Step 6: Generate Configuration

Create `.scrum-claude.json` in the project root:

```json
{
  "version": "1.0",
  "github": {
    "project": {
      "number": <selected-number>,
      "owner": "<selected-owner>",
      "ownerType": "<user|organization>"
    },
    "fields": {
      "status": "<status-field-name>",
      "sprint": "<sprint-field-name>",
      "priority": "<priority-field-name>",
      "estimate": "<estimate-field-name>"
    },
    "statuses": {
      "backlog": "<backlog-status>",
      "todo": "<todo-status>",
      "inProgress": "<in-progress-status>",
      "inReview": "<in-review-status>",
      "done": "<done-status>"
    }
  },
  "sprint": {
    "durationDays": 14,
    "currentNumber": 1
  }
}
```

## Step 7: Verify Setup

Test the configuration:
```bash
# Try fetching items
gh project item-list <number> --owner <owner> --limit 5 --format json
```

## Success Message

```
✅ GitHub Projects integration configured!

Project: <project-name> (#<number>)
Owner: <owner>

Available commands:
- /agile:sprint-planning [number] - Plan a sprint
- /agile:daily-standup - Daily status report
- /agile:refinement - Refine backlog items

Start with /agile:refinement to prepare tasks for your first sprint.
```
