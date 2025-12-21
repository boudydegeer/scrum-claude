# Sprint Planning Flow

## Overview
Sprint Planning selects refined tasks for the upcoming sprint. Only refined tasks can enter a sprint.

## Trigger
- User runs `/sprint-planning [number]`
- Start of a new sprint

## Agents Involved
- **Scrum Master** - Facilitates the session
- **Product Owner** - Prioritizes items

## Skills Used
- `move-issue` - To assign tasks to sprint
- `comment-issue` - To add sprint notes

## Prerequisites
- Refined tasks exist in backlog
- GitHub Project configured

## Process

### Step 1: Check for Refined Tasks
```bash
gh project item-list <number> --owner <owner> --format json
```
Filter for items marked as "Refined".

**If no refined tasks:**
- Notify user: "No refined tasks available for sprint planning."
- Automatically initiate Refinement Flow
- Return here after refinement

### Step 2: Display Backlog
Show user all refined tasks with:
- Title
- Priority
- Estimate (S/M/L/XL)
- Dependencies

### Step 3: Capacity Planning
Calculate sprint capacity:
- Sprint duration (from config)
- Available story points
- Consider dependencies

### Step 4: Select Sprint Items
Ask user which items to include in sprint:
- Suggest items based on priority and capacity
- User confirms or adjusts selection

### Step 5: Define Sprint Goal
Ask user: "What is the goal for Sprint [number]?"

### Step 6: Assign to Sprint
For each selected item:
1. Update Sprint field in GitHub Project
2. Move status to "Todo" (if not already)
3. Comment: "Added to Sprint [number]"

### Step 7: Summary
Output sprint plan:
- Sprint goal
- Selected items with estimates
- Total story points
- Risks/dependencies

## Expected Outcome
- Sprint has defined goal
- Tasks are assigned to sprint
- Team knows what to work on

## Example

```
User: /sprint-planning 5

SM: "Checking for refined tasks..."
SM: "Found 8 refined tasks."

SM: "Backlog (refined):
     #42 - Add auth (M) - Priority: High
     #43 - Dashboard (L) - Priority: High
     #44 - Bug fix (S) - Priority: Medium"

SM: "Sprint capacity: ~20 points"
SM: "Suggested: #42, #44 (13 points). Include #43?"

User: "Yes, include all three"

SM: "Sprint goal?"
User: "Complete user authentication and dashboard MVP"

SM: [Assigns tasks to Sprint 5]

SM: "Sprint 5 planned:
     Goal: Complete user authentication and dashboard MVP
     Items: #42, #43, #44
     Total: 18 points
     Duration: 2 weeks"
```
