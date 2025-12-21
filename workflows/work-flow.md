# Work Flow

## Overview
The main workflow for implementing tasks. Scrum Master assigns work, agents execute autonomously, QA reviews, and the cycle continues until done.

## Trigger
- User says "let's start working" / "empecemos a trabajar"
- User says "next task"
- After previous task is completed

## Agents Involved
- **Scrum Master** - Reads board, selects and assigns tasks
- **Tech Lead / DevOps / Security** - Implements the task (depending on type)
- **QA Tester** - Reviews completed work

## Skills Used
- `move-issue` - To change task status
- `comment-issue` - To document progress and findings

## Prerequisites
- Sprint has refined tasks in "Todo" status
- GitHub Project configured

## Process

### Step 1: Scrum Master Reads Board
```bash
gh project item-list <number> --owner <owner> --format json
```
Filter for items in "Todo" status within current sprint.

### Step 2: Select Task
SM selects highest priority task based on:
1. Priority field value
2. Dependencies (blocked tasks skip)
3. Sprint assignment

### Step 3: Assign to Agent
SM determines which agent should work on it:
- Code implementation → **Tech Lead**
- Infrastructure/CI → **DevOps**
- Security-related → **Security**
- Bug fixes → **Tech Lead** or relevant expert

### Step 4: Agent Executes

#### 4.1 Move to In Progress
Agent uses `move-issue` skill:
```
move-issue #<number> "In Progress"
```

#### 4.2 Implement
Agent performs the actual work:
- Writes code
- Creates tests
- Makes necessary changes

#### 4.3 Document Progress
Agent uses `comment-issue` skill:
```
comment-issue #<number> "Implemented using X pattern. Added Y tests."
```

#### 4.4 Move to In Review
Agent uses `move-issue` skill:
```
move-issue #<number> "In Review"
```

#### 4.5 Notify Completion
Agent tells Claude: "I've completed task #<number>. Ready for QA."

### Step 5: QA Review

Claude assigns to **QA Tester** agent.

#### 5.1 QA Reviews Work
- Checks implementation against acceptance criteria
- Runs tests
- Verifies edge cases

#### 5.2 Decision

**If errors found:**
1. `comment-issue #<number> "Found issues: [list of errors]"`
2. `move-issue #<number> "In Progress"`
3. Tell Claude: "Task has errors, needs fixes"
4. → Claude re-assigns to original agent (go to Step 4)

**If no errors:**
1. `move-issue #<number> "Done"`
2. Tell Claude: "QA passed, task complete"

### Step 6: Next Task
Claude asks user: "Task completed. Next task?"
- If yes → Go to Step 1
- If no → End work session

## Flow Diagram

```
SM: Read Board → Select Task → Assign Agent
                                    ↓
Agent: move→InProgress → Implement → comment → move→InReview
                                    ↓
                            Claude: Assign QA
                                    ↓
QA: Review → Errors? ─────Yes────→ comment → move→InProgress
                │                              ↓
                No                    Claude: Re-assign Agent
                ↓                              ↓
         move→Done              (repeat until QA passes)
                ↓
        Claude: "Next task?"
```

## Example Session

```
User: "Let's start working"

SM: "Reading board... Found 3 tasks in Todo."
SM: "Highest priority: #42 'Add user auth' - Assigning to Tech Lead"

Tech Lead: [move-issue #42 "In Progress"]
Tech Lead: "Starting implementation..."
Tech Lead: [implements OAuth2 login]
Tech Lead: [comment-issue #42 "Implemented OAuth2 with Google provider"]
Tech Lead: [move-issue #42 "In Review"]
Tech Lead: "Claude, I've completed #42. Ready for QA."

Claude: "Assigning to QA Tester for review."

QA: "Reviewing task #42..."
QA: "Testing login flow..."
QA: [comment-issue #42 "Error: Session not persisting after page refresh"]
QA: [move-issue #42 "In Progress"]
QA: "Claude, found errors. Needs fix."

Claude: "Tech Lead, please fix the session persistence issue."

Tech Lead: [fixes issue]
Tech Lead: [move-issue #42 "In Review"]
Tech Lead: "Fixed. Ready for re-review."

QA: "Re-reviewing..."
QA: "All tests pass. Acceptance criteria met."
QA: [move-issue #42 "Done"]
QA: "Claude, QA passed."

Claude: "Task #42 complete! Next task?"
```
