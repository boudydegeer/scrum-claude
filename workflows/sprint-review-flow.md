# Sprint Review Flow

## Overview
Sprint Review is a ceremony where the team demonstrates completed work to stakeholders, gathers feedback, and ensures delivered features meet expectations. The Product Owner validates acceptance criteria and stakeholders provide input for future iterations.

## Trigger
- User runs `/sprint-review`
- User says "let's do the sprint review"
- End of sprint date reached

## Agents Involved
- **Claude** (facilitator) - Leads the review session
- **Product Owner** - Validates acceptance criteria, represents stakeholders
- **Scrum Master** - Presents sprint metrics and velocity
- **Tech Lead** - Demos technical implementations
- **QA Tester** - Reports on quality metrics

## Skills Used
- `comment-issue` - To record feedback on issues
- `move-issue` - To update status based on acceptance

## Prerequisites
- Sprint has ended or is ending
- Completed work exists in "Done" status
- GitHub Project configured

## Process

### Step 1: Start Review Session
Claude announces: "Starting Sprint Review for Sprint [N]."

### Step 2: Gather Sprint Summary
```bash
gh project item-list <number> --owner <owner> --format json
```
Filter for items in "Done" status for current sprint.

### Step 3: Scrum Master Presents Metrics
SM reports:
- Total story points committed vs completed
- Number of tasks completed
- Sprint velocity
- Any carryover items

### Step 4: Demo Each Completed Item

#### 4.1 Present Item
For each completed task:
- Claude reads the task title and description
- Tech Lead explains what was implemented
- Live demo if applicable

#### 4.2 Product Owner Validation
PO checks:
- Does it meet acceptance criteria?
- Is the user story satisfied?
- Any gaps identified?

#### 4.3 Gather Stakeholder Feedback
Claude asks user (representing stakeholders):
1. "Does this meet your expectations?"
2. "Any feedback or changes needed?"
3. "Should we add follow-up tasks?"

#### 4.4 Record Feedback
Use `comment-issue` skill:
```
comment-issue #<number> "Sprint Review Feedback: [feedback from stakeholders]"
```

### Step 5: Handle Incomplete Items

#### 5.1 Review Carryover
For tasks not completed:
- Why wasn't it completed?
- Should it carry over to next sprint?
- Does it need re-estimation?

#### 5.2 Update Status
If carryover approved:
```
move-issue #<number> "Todo"
```
Add comment about carryover reason.

### Step 6: Capture New Items
If stakeholder feedback generates new work:
- Document as new backlog items
- Flag for refinement

### Step 7: Close Review
Claude summarizes:
- What was accepted
- What needs rework
- New items identified
- Overall sprint success assessment

## Expected Outcome
- All completed work is reviewed and accepted (or flagged for rework)
- Stakeholder feedback is documented on relevant issues
- Incomplete work is properly handled (carryover or removed)
- New backlog items are captured from feedback
- Sprint success metrics are recorded

## Example Session

```
Claude: "Starting Sprint Review for Sprint 3."

SM: "Sprint 3 Metrics:
     - Committed: 21 story points
     - Completed: 18 story points
     - Velocity: 18 pts
     - Tasks done: 7 of 9
     - Carryover: 2 tasks"

Claude: "Let's review completed work."

Claude: "Task #42: 'Add user authentication'"
Tech Lead: "Implemented OAuth2 with Google. Users can login,
            sessions persist for 24 hours as specified."

Claude: "Product Owner, does this meet acceptance criteria?"
PO: "Checking... Login works, session persists. Accepted."

Claude: "Stakeholder feedback?"
User: "Looks good. Can we add 'Remember me' option?"

Claude: [comment-issue #42 "Sprint Review: Accepted. New request: Add 'Remember me' checkbox"]

Claude: "I'll add 'Remember me' feature to backlog."

Claude: "Next: Task #43: 'Setup CI pipeline'"
DevOps: "Pipeline configured with GitHub Actions. Runs tests
         and deploys to staging on merge to main."

PO: "Verified. Deployment works correctly. Accepted."

Claude: "Carryover items: #44 and #45 not completed."
SM: "#44 was blocked by external dependency.
     #45 was underestimated - needs to be L not M."

Claude: "Moving #44 and #45 to next sprint backlog."

Claude: "Sprint 3 Review Complete:
         - 7 tasks accepted
         - 2 tasks carried over
         - 1 new feature request added to backlog
         - Sprint velocity: 18 points"
```
