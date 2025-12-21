# Refinement Flow

## Overview
Refinement is the process of preparing backlog items for sprint planning. Tasks MUST be refined before they can enter a sprint.

## Trigger
- User runs `/refinement`
- Sprint Planning detects no refined tasks
- User says "let's refine the backlog"

## Agents Involved
- **Claude** (facilitator) - Leads the refinement session
- **Product Owner** - Clarifies requirements
- **Tech Lead** - Assesses technical feasibility
- **Security** - Identifies security concerns (when relevant)
- **DevOps** - Identifies infrastructure needs (when relevant)

## Skills Used
- `comment-issue` - To update issues with refinement notes

## Prerequisites
- GitHub Project configured (`.scrum-claude.json` exists)
- Backlog items exist in the project

## Process

### Step 1: Start Session
Claude announces: "Let's refine the backlog tasks."

### Step 2: Load Unrefined Tasks
```bash
# Get items without "Refined" label or status
gh project item-list <number> --owner <owner> --format json
```
Filter for items NOT marked as refined.

### Step 3: For Each Unrefined Task

#### 3.1 Read Task
- Read issue title and description
- Identify what type of work it is (feature, bug, tech debt)

#### 3.2 Analyze Feasibility
- If technical questions → Consult **Tech Lead**
- If security concerns → Consult **Security** agent
- If infrastructure needs → Consult **DevOps** agent

#### 3.3 Discuss with User
Ask the user:
1. "What are the acceptance criteria for this task?"
2. "Are there any dependencies?"
3. "What's the estimated complexity? (S/M/L/XL)"

#### 3.4 Update Issue
Use `comment-issue` skill to add:
- Acceptance criteria
- Dependencies identified
- Complexity estimate
- Technical notes from expert agents

#### 3.5 Mark as Refined
Update the issue status/label to "Refined" in GitHub Project.

### Step 4: Continue or Stop
Ask user: "Continue with next task or stop here?"
- If continue → Go to Step 3 with next task
- If stop → End session with summary

## Expected Outcome
- Tasks have clear acceptance criteria
- Estimates are assigned
- Dependencies are documented
- Tasks are marked as "Refined" and ready for sprint planning

## Example Session

```
Claude: "Let's refine the backlog. I found 5 unrefined tasks."

Claude: "Task #42: 'Add user authentication'"
Claude: "Let me consult the Tech Lead about feasibility..."

Tech Lead: "This requires OAuth2 integration. Estimated M complexity.
            Dependencies: Need to set up auth provider first."

Claude: "User, what are the acceptance criteria?"
User: "User can login with Google, session persists for 24h"

Claude: "Updating issue with:
         - Acceptance: Login with Google, 24h session
         - Estimate: M
         - Dependencies: Auth provider setup
         Marking as Refined."

Claude: "Continue with next task?"
```
