---
name: move-issue
description: Move a GitHub Project issue to a different status. Use when starting work (In Progress), finishing (In Review), or completing (Done).
---

# Move Issue Skill

Move an issue to a different status column in GitHub Projects.

## Usage

When you need to change an issue's status, use this skill by specifying:
1. The issue number
2. The target status

## Available Statuses

From `.scrum-claude.json` configuration:
- `backlog` - Item is in backlog
- `todo` - Ready to work on
- `in-progress` - Currently being worked on
- `in-review` - Awaiting QA/review
- `done` - Completed

## How to Execute

### Step 1: Load Configuration
```bash
CONFIG=$(cat .scrum-claude.json)
PROJECT_NUM=$(echo "$CONFIG" | jq -r '.github.project.number')
OWNER=$(echo "$CONFIG" | jq -r '.github.project.owner')
```

### Step 2: Get Project ID
```bash
PROJECT_ID=$(gh project list --owner "$OWNER" --format json | \
  jq -r ".projects[] | select(.number == $PROJECT_NUM) | .id")
```

### Step 3: Find Item ID
```bash
# Find item by issue number
ITEM_ID=$(gh project item-list $PROJECT_NUM --owner "$OWNER" --format json | \
  jq -r ".items[] | select(.content.number == <issue-number>) | .id")
```

### Step 4: Get Status Field and Option IDs
```bash
# Get Status field ID
FIELD_ID=$(gh project field-list $PROJECT_NUM --owner "$OWNER" --format json | \
  jq -r '.fields[] | select(.name == "Status") | .id')

# Get target status option ID
OPTION_ID=$(gh project field-list $PROJECT_NUM --owner "$OWNER" --format json | \
  jq -r '.fields[] | select(.name == "Status") | .options[] | select(.name == "<target-status>") | .id')
```

### Step 5: Update Item
```bash
gh project item-edit \
  --id "$ITEM_ID" \
  --project-id "$PROJECT_ID" \
  --field-id "$FIELD_ID" \
  --single-select-option-id "$OPTION_ID"
```

## Examples

### Move to In Progress
```
I'm starting work on issue #42.
[Execute move-issue #42 "In Progress"]
```

### Move to In Review
```
I've completed the implementation for #42.
[Execute move-issue #42 "In Review"]
```

### Move to Done
```
QA passed for #42.
[Execute move-issue #42 "Done"]
```

### Move back to In Progress (after QA rejection)
```
Found issues in #42, moving back for fixes.
[Execute move-issue #42 "In Progress"]
```

## When to Use

- **Starting work**: Move from Todo → In Progress
- **Finished implementing**: Move from In Progress → In Review
- **QA passed**: Move from In Review → Done
- **QA failed**: Move from In Review → In Progress
- **Reopening**: Move from Done → In Progress

## Output

After executing, confirm:
```
✅ Issue #<number> moved to "<status>"
```
