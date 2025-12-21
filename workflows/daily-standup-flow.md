# Daily Standup Flow

## Overview
Daily status report showing progress, plans, and blockers based on GitHub Project board.

## Trigger
- User runs `/daily-standup`
- Every morning (if automated)
- User asks "what's the status?"

## Agents Involved
- **Scrum Master** - Generates the report

## Skills Used
- None (read-only workflow)

## Prerequisites
- Active sprint exists
- GitHub Project configured

## Process

### Step 1: Gather Data
```bash
# Get project items
gh project item-list <number> --owner <owner> --format json

# Get recent commits
git log --since='24 hours ago' --oneline --all

# Get current branch
git branch --show-current

# Get git status
git status --short
```

### Step 2: Categorize by Status

Group items by status field:
- **Done (last 24h)**: Items moved to Done recently
- **In Progress**: Currently being worked on
- **In Review**: Awaiting QA
- **Blocked**: Items with blockers
- **Todo**: Ready to start

### Step 3: Generate Report

#### Yesterday (Completed)
- Items moved to Done
- PRs merged
- Commits made

#### Today (Planned)
- Items in "In Progress"
- Next items from "Todo"

#### Blockers
- Items stuck in same status
- Failed tests
- Merge conflicts
- Dependencies waiting

#### Sprint Progress
- Days remaining
- Items done vs remaining
- Story points completed

### Step 4: Output Report

Format as markdown with clear sections.

## Expected Outcome
- Clear picture of current sprint status
- Identified blockers
- Plan for the day

## Example Output

```
# Daily Standup - Sprint 5, Day 3

## Yesterday (Completed)
- ✅ #42 Add user auth - DONE
- 📝 5 commits pushed
- 🔀 1 PR merged

## Today (Planned)
- 🔄 #43 Dashboard (In Progress)
- 📋 #44 Bug fix (Todo - next up)

## Blockers
- ⚠️ #45 Waiting for API endpoint from backend team

## Sprint Progress
- Day 3 of 10
- Items: 1/4 done (25%)
- Points: 5/18 done (28%)

---
Status: On Track 🟢
```
