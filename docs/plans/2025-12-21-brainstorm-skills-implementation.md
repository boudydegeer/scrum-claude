# Implementation Plan: Brainstorm & Write-Plan Skills

> **Based on:** [Design Document](./2025-12-21-brainstorm-skills-design.md)
> **Created:** 2025-12-21
> **Estimated Total Time:** 4-5 hours

---

## Overview

This plan implements the brainstorm workflow for scrum-claude plugin:
- **Skill:** `brainstorm` - Interactive ideation with agent consultation
- **Skill:** `write-plan` - Generate granular TDD tasks from Epic
- **Command:** `/agile:brainstorm` - Entry point orchestrating both skills

---

## Task 1: Create Directory Structure for New Skills

**Objective:** Set up the folder structure for the two new skills.

**Time:** 5-10 minutes

### Files to Create

```
skills/
  brainstorm/
    SKILL.md        (empty placeholder)
  write-plan/
    SKILL.md        (empty placeholder)
```

### Implementation

```bash
mkdir -p skills/brainstorm skills/write-plan
touch skills/brainstorm/SKILL.md
touch skills/write-plan/SKILL.md
```

### Verification

```bash
ls -la skills/brainstorm/SKILL.md skills/write-plan/SKILL.md
```

### Done When

- [ ] Both directories exist under `skills/`
- [ ] Both contain an empty `SKILL.md` file
- [ ] `ls skills/` shows 7 skill directories (5 existing + 2 new)

---

## Task 2: Implement Brainstorm Skill - Frontmatter and Overview

**Objective:** Create the SKILL.md header with proper metadata and skill description.

**Time:** 15 minutes

### File to Modify

`skills/brainstorm/SKILL.md`

### Content

```markdown
---
name: brainstorm
description: Use when creating or developing, before writing code or implementation plans - refines rough ideas into fully-formed designs through collaborative questioning, alternative exploration, and incremental validation. Don't use during clear 'mechanical' processes
allowed-tools: Read, Bash(gh:*)
---

# Brainstorm Skill

Transform rough feature ideas into well-designed Epics through structured questioning and expert agent consultation.

## When to Use

- Starting a new feature that requires design decisions
- Large initiatives that span multiple sprints
- Features with unclear technical approach
- Ideas that need input from multiple perspectives (security, infra, etc.)

## When NOT to Use

- Simple bug fixes with clear solutions
- Mechanical tasks (rename variable, add test)
- Tasks already refined with clear acceptance criteria

## Prerequisites

Check that configuration exists:
```bash
cat .scrum-claude.json 2>/dev/null || echo "ERROR: Run /agile:setup first"
```

## Process Overview

1. **Phase 1:** Understand the Idea (questions)
2. **Phase 2:** Consult Relevant Agents (technical input)
3. **Phase 3:** Present Design and Create Epic (output)
```

### Verification

```bash
head -30 skills/brainstorm/SKILL.md
```

### Done When

- [ ] SKILL.md has valid YAML frontmatter with name, description, allowed-tools
- [ ] Overview section explains when to use/not use
- [ ] Process overview lists the 3 phases

---

## Task 3: Implement Brainstorm Skill - Phase 1 (Questions)

**Objective:** Add Phase 1 content: question templates for understanding the idea.

**Time:** 20 minutes

### File to Modify

`skills/brainstorm/SKILL.md` (append)

### Content to Append

```markdown

---

## Phase 1: Understand the Idea

Ask questions one at a time. Wait for answers before proceeding.

### Core Questions (Always Ask)

1. **Problem Statement**
   > "What problem are you trying to solve with this feature?"

2. **Target Users**
   > "Who will use this feature? (e.g., end users, admins, developers)"

3. **Success Criteria**
   > "How will you know this feature is successful? What does 'done' look like?"

4. **Scope Boundaries**
   > "What is explicitly OUT of scope for this feature?"

### Contextual Questions (Based on Answers)

**If user mentions authentication/authorization:**
> "Will this require new roles or permissions? Should we involve Security review?"

**If user mentions data storage:**
> "What data will be stored? Any sensitive information that needs encryption?"

**If user mentions external services:**
> "What third-party services will this integrate with? Any API limitations?"

**If user mentions UI:**
> "Do you have wireframes or mockups? Should this match existing design patterns?"

**If timeline is mentioned:**
> "What's the deadline? Is there a phased rollout option?"

### Question Format Guidelines

- Prefer multiple choice when options are known:
  > "How should users authenticate? Options: (a) OAuth with Google, (b) Email/password, (c) Both"

- One question at a time - don't overwhelm

- Summarize understanding before moving to Phase 2:
  > "Let me confirm I understand:
  > - Problem: [X]
  > - Users: [Y]
  > - Success: [Z]
  > Does this capture the essence?"
```

### Verification

```bash
grep -c "Phase 1" skills/brainstorm/SKILL.md  # Should be 1+
grep "Problem Statement" skills/brainstorm/SKILL.md
```

### Done When

- [ ] Phase 1 section exists with Core Questions
- [ ] Contextual questions cover security, data, integrations, UI
- [ ] Multiple choice format documented
- [ ] Summary confirmation step included

---

## Task 4: Implement Brainstorm Skill - Phase 2 (Agent Consultation)

**Objective:** Add Phase 2 content: logic for detecting and consulting relevant agents.

**Time:** 25 minutes

### File to Modify

`skills/brainstorm/SKILL.md` (append)

### Content to Append

```markdown

---

## Phase 2: Consult Relevant Agents

Based on the answers from Phase 1, determine which expert agents should provide input.

### Agent Detection Matrix

| If idea involves... | Consult Agent | Ask About |
|---------------------|---------------|-----------|
| API endpoints, database schema, architecture | **Tech Lead** | Technical approach, patterns, complexity |
| Authentication, authorization, sensitive data | **Security** | Vulnerabilities, compliance, encryption |
| Deployment, scaling, infrastructure | **DevOps** | Hosting, CI/CD, monitoring |
| Test strategy, edge cases, regression | **QA** | Testing approach, coverage requirements |
| User flows, business logic, prioritization | **Product Owner** | Business value, user impact |

### Consultation Process

1. **Announce consultation:**
   > "Based on your description, I'll consult with [Agent Names] for their input."

2. **For each relevant agent, formulate a focused question:**

   **Tech Lead Prompt:**
   > "We're designing [feature]. The requirements are:
   > - [Requirement 1]
   > - [Requirement 2]
   > What technical approach would you recommend? What are the key architectural decisions?"

   **Security Prompt:**
   > "Feature: [feature]
   > Data involved: [data types]
   > Authentication: [method]
   > What security considerations should we address? Any compliance requirements?"

   **DevOps Prompt:**
   > "Feature: [feature]
   > Expected scale: [traffic/data volume]
   > What infrastructure is needed? Any deployment considerations?"

   **QA Prompt:**
   > "Feature: [feature]
   > User flows: [main flows]
   > What testing strategy do you recommend? Critical edge cases?"

3. **Synthesize agent responses:**
   > "Here's what the experts recommend:
   > - **Technical:** [Tech Lead input]
   > - **Security:** [Security input]
   > - **Infrastructure:** [DevOps input]
   >
   > Do you have questions about any of these recommendations?"

### Handling Conflicts

If agents give conflicting advice:
1. Present both perspectives to the user
2. Explain trade-offs
3. Ask user to decide

> "Tech Lead suggests [X] for simplicity, but Security recommends [Y] for better protection. Which priority matters more for this feature?"
```

### Verification

```bash
grep -c "Phase 2" skills/brainstorm/SKILL.md  # Should be 1+
grep "Agent Detection Matrix" skills/brainstorm/SKILL.md
grep "Tech Lead Prompt" skills/brainstorm/SKILL.md
```

### Done When

- [ ] Agent Detection Matrix table exists
- [ ] Consultation process with 3 steps documented
- [ ] Each agent has a specific prompt template
- [ ] Conflict handling procedure documented

---

## Task 5: Implement Brainstorm Skill - Phase 3 (Epic Creation)

**Objective:** Add Phase 3 content: design validation and Epic creation in GitHub.

**Time:** 25 minutes

### File to Modify

`skills/brainstorm/SKILL.md` (append)

### Content to Append

```markdown

---

## Phase 3: Present Design and Create Epic

### Design Presentation

Present the synthesized design in sections. Validate each before proceeding.

#### Section 1: Problem & User Story
> "**Problem Statement:**
> [Synthesized problem from Phase 1]
>
> **User Story:**
> As a [user type],
> I want [functionality],
> So that [benefit].
>
> Does this accurately capture the intent?"

#### Section 2: Technical Approach
> "**Technical Approach:**
> [Tech Lead recommendations]
>
> - Architecture: [chosen pattern]
> - Components: [list of components]
> - Integrations: [external services]
>
> Any concerns with this approach?"

#### Section 3: Additional Considerations
> "**Security Considerations:**
> [Security agent input, if applicable]
>
> **Infrastructure Notes:**
> [DevOps agent input, if applicable]
>
> Anything to add or modify?"

#### Section 4: Acceptance Criteria
> "Based on our discussion, here are the acceptance criteria:
> - [ ] [Criterion 1 from success criteria]
> - [ ] [Criterion 2]
> - [ ] [Criterion 3]
>
> Anything missing?"

### Create Epic in GitHub

Once design is validated:

```bash
# Load configuration
CONFIG=$(cat .scrum-claude.json)
PROJECT_NUM=$(echo "$CONFIG" | jq -r '.github.project.number')
OWNER=$(echo "$CONFIG" | jq -r '.github.project.owner')
REPO=$(gh repo view --json nameWithOwner -q '.nameWithOwner')

# Create Epic issue
gh issue create \
  --title "[Epic] <feature-title>" \
  --label "epic,feature" \
  --body "$(cat <<'EPIC_BODY'
## Problem Statement
[Problem from Phase 1]

## User Story
As a [user type],
I want [functionality],
So that [benefit].

## Technical Approach
[Tech Lead recommendations]

- **Architecture:** [pattern]
- **Components:** [list]
- **Integrations:** [services]

## Acceptance Criteria
- [ ] [Criterion 1]
- [ ] [Criterion 2]
- [ ] [Criterion 3]

## Security Considerations
[Security agent input or "N/A"]

## Infrastructure Notes
[DevOps agent input or "N/A"]

## Implementation Tasks
<!-- To be filled by write-plan skill -->
_Run `/agile:brainstorm` with "continue to planning" to generate tasks._
EPIC_BODY
)"
```

### Add Epic to Project

```bash
# Get the issue number from the created issue
EPIC_NUMBER=$(gh issue list --limit 1 --json number -q '.[0].number')

# Add to project
gh project item-add $PROJECT_NUM --owner "$OWNER" --url "https://github.com/$REPO/issues/$EPIC_NUMBER"
```

### Output

After creating:
```
Epic created: #<number> - [Epic] <feature-title>
Added to project board in Backlog.

Would you like to continue to implementation planning? (This will generate granular tasks for this Epic)
```

---

## Checkpoint

After Phase 3, ask:
> "Epic #<number> has been created. Would you like me to generate an implementation plan with granular tasks? (y/n)"

If yes: Proceed to `write-plan` skill
If no: End session
```

### Verification

```bash
grep "Phase 3" skills/brainstorm/SKILL.md
grep "gh issue create" skills/brainstorm/SKILL.md
grep "Checkpoint" skills/brainstorm/SKILL.md
```

### Done When

- [ ] Design presentation sections documented
- [ ] Epic template with all sections included
- [ ] `gh issue create` command with proper body
- [ ] `gh project item-add` command to add to project
- [ ] Checkpoint question documented

---

## Task 6: Implement Write-Plan Skill - Frontmatter and Phase 1

**Objective:** Create the write-plan SKILL.md with metadata and Epic analysis phase.

**Time:** 20 minutes

### File to Modify

`skills/write-plan/SKILL.md`

### Content

```markdown
---
name: write-plan
description: Create detailed implementation plan with bite-sized tasks. Use after brainstorming or when breaking down Epics into actionable work items.
allowed-tools: Read, Bash(gh:*)
---

# Write-Plan Skill

Generate granular, TDD-based implementation tasks from an Epic or design document.

## When to Use

- After completing brainstorm skill
- When an Epic needs to be broken into sprint tasks
- Before starting implementation of a complex feature
- When onboarding new developers to a feature

## Prerequisites

An Epic issue must exist with:
- Problem statement
- Technical approach
- Acceptance criteria

## Process Overview

1. **Phase 1:** Analyze Epic
2. **Phase 2:** Generate Granular Tasks
3. **Phase 3:** Create Sub-issues in GitHub

---

## Phase 1: Analyze Epic

### Step 1: Read Epic Content

```bash
# Get Epic details
gh issue view <epic-number> --json title,body,labels
```

### Step 2: Extract Key Information

Parse the Epic body to identify:
- **Technical Approach:** Architecture, components, integrations
- **Acceptance Criteria:** What must work when done
- **Security/DevOps Notes:** Special requirements

### Step 3: Identify Implementation Components

Break down the technical approach into:
1. **Data layer** - Models, schemas, migrations
2. **Business logic** - Services, validators, transformations
3. **API layer** - Endpoints, DTOs, authentication
4. **UI layer** - Components, pages, styling (if applicable)
5. **Testing** - Unit, integration, e2e tests
6. **Infrastructure** - Config, deployment, monitoring (if applicable)

### Step 4: Consult Tech Lead

> "I've analyzed Epic #<number>. The implementation involves:
> - [Component 1]
> - [Component 2]
> - [Component 3]
>
> Recommended order of implementation?
> Any dependencies I should be aware of?"

Incorporate Tech Lead feedback into task sequencing.
```

### Verification

```bash
head -60 skills/write-plan/SKILL.md
grep "Phase 1" skills/write-plan/SKILL.md
```

### Done When

- [ ] SKILL.md has valid YAML frontmatter
- [ ] When to use section explains context
- [ ] Phase 1 documents Epic analysis steps
- [ ] Tech Lead consultation included

---

## Task 7: Implement Write-Plan Skill - Phase 2 (Task Generation)

**Objective:** Add Phase 2 content: granular task generation with TDD structure.

**Time:** 25 minutes

### File to Modify

`skills/write-plan/SKILL.md` (append)

### Content to Append

```markdown

---

## Phase 2: Generate Granular Tasks

### Task Granularity Rules

Each task should:
- Take **15-30 minutes** to complete
- Be **independently testable**
- Have a **single responsibility**
- Include **TDD cycle** (test first)

### Task Structure Template

For each task, define:

```markdown
## Objective
[What is achieved by completing this task - one sentence]

## Files
- **Create:** `path/to/new/file.ts`
- **Modify:** `path/to/existing.ts` (lines X-Y)
- **Test:** `tests/path/to/test.ts`

## Implementation

### Step 1: Write Failing Test
```typescript
// Test code here
```

### Step 2: Run Test (Expect FAIL)
```bash
npm test -- --grep "test name"
```

### Step 3: Implement
```typescript
// Implementation code here
```

### Step 4: Run Test (Expect PASS)
```bash
npm test -- --grep "test name"
```

### Step 5: Commit
```bash
git add .
git commit -m "feat(module): add feature description"
```

## Done When
- [ ] Test passes
- [ ] Code committed
- [ ] No linting errors
```

### Task Generation Pattern

For a typical feature, generate tasks in this order:

1. **Setup task** - Create file structure, types/interfaces
2. **Data layer tasks** - One task per model/entity
3. **Business logic tasks** - One task per service method
4. **API tasks** - One task per endpoint
5. **Integration tasks** - Connect components
6. **Edge case tasks** - Error handling, validation
7. **Polish tasks** - Logging, documentation

### Example: "User Authentication" Feature

| # | Task | Files | Time |
|---|------|-------|------|
| 1 | Create User model and types | `models/User.ts`, `types/auth.ts` | 15 min |
| 2 | Implement password hashing service | `services/hash.ts`, `tests/hash.test.ts` | 20 min |
| 3 | Create registration endpoint | `routes/auth.ts`, `tests/auth.test.ts` | 25 min |
| 4 | Create login endpoint | `routes/auth.ts`, `tests/auth.test.ts` | 25 min |
| 5 | Implement JWT token generation | `services/token.ts`, `tests/token.test.ts` | 20 min |
| 6 | Add authentication middleware | `middleware/auth.ts`, `tests/middleware.test.ts` | 20 min |
| 7 | Handle invalid credentials error | `routes/auth.ts`, `tests/auth.test.ts` | 15 min |
| 8 | Add rate limiting to auth routes | `middleware/rateLimit.ts` | 15 min |

### Handling Dependencies

If Task B depends on Task A:
- Note in Task B: "**Depends on:** Task #X"
- Ensure Task A is created first
- Use blocking relationship in GitHub (if available)
```

### Verification

```bash
grep "Phase 2" skills/write-plan/SKILL.md
grep "Task Granularity" skills/write-plan/SKILL.md
grep "TDD" skills/write-plan/SKILL.md
```

### Done When

- [ ] Task granularity rules documented (15-30 min, testable, single responsibility)
- [ ] Task structure template with TDD steps
- [ ] Task generation pattern with order
- [ ] Example feature breakdown table
- [ ] Dependency handling documented

---

## Task 8: Implement Write-Plan Skill - Phase 3 (GitHub Sub-issues)

**Objective:** Add Phase 3 content: creating sub-issues in GitHub and linking to Epic.

**Time:** 25 minutes

### File to Modify

`skills/write-plan/SKILL.md` (append)

### Content to Append

```markdown

---

## Phase 3: Create Sub-issues in GitHub

### Step 1: Load Configuration

```bash
CONFIG=$(cat .scrum-claude.json)
PROJECT_NUM=$(echo "$CONFIG" | jq -r '.github.project.number')
OWNER=$(echo "$CONFIG" | jq -r '.github.project.owner')
REPO=$(gh repo view --json nameWithOwner -q '.nameWithOwner')
```

### Step 2: Create Each Task as Issue

For each generated task:

```bash
gh issue create \
  --title "<task-title>" \
  --label "task,sprint-ready" \
  --body "$(cat <<'TASK_BODY'
## Objective
[Objective from task]

**Parent Epic:** #<epic-number>

## Files
- **Create:** `path/to/file`
- **Modify:** `path/to/file`
- **Test:** `path/to/test`

## Implementation

### Step 1: Write Failing Test
```[language]
[Test code]
```

### Step 2: Run Test (Expect FAIL)
```bash
[Test command]
```

### Step 3: Implement
```[language]
[Implementation code or pseudocode]
```

### Step 4: Run Test (Expect PASS)
```bash
[Test command]
```

### Step 5: Commit
```bash
git add .
git commit -m "[commit message]"
```

## Done When
- [ ] Test passes
- [ ] Code committed
- [ ] No linting errors

---
*Generated by write-plan skill*
TASK_BODY
)"
```

### Step 3: Add Task to Project

```bash
TASK_NUMBER=$(gh issue list --limit 1 --json number -q '.[0].number')
gh project item-add $PROJECT_NUM --owner "$OWNER" --url "https://github.com/$REPO/issues/$TASK_NUMBER"
```

### Step 4: Update Epic with Task List

After all tasks are created, update the Epic body:

```bash
# Get current Epic body
EPIC_BODY=$(gh issue view <epic-number> --json body -q '.body')

# Append task list to Implementation Tasks section
TASK_LIST="
## Implementation Tasks
- [ ] #<task1-number> - <task1-title>
- [ ] #<task2-number> - <task2-title>
- [ ] #<task3-number> - <task3-title>
...
"

# Update Epic
gh issue edit <epic-number> --body "$UPDATED_BODY"
```

### Output Summary

After creating all tasks:

```
Implementation Plan Created for Epic #<epic-number>

Tasks created:
1. #<num1> - <title1> (15 min)
2. #<num2> - <title2> (20 min)
3. #<num3> - <title3> (25 min)
...

Total estimated time: X hours Y minutes
All tasks added to project board as "sprint-ready"

Next steps:
- Use /agile:refinement to review and estimate tasks
- Use /agile:sprint-planning to add tasks to a sprint
```

---

## Labels to Use

| Label | Purpose |
|-------|---------|
| `epic` | Marks parent Epic issues |
| `feature` | Indicates new functionality |
| `task` | Marks implementation sub-tasks |
| `sprint-ready` | Task is refined and ready for sprint |

Ensure labels exist (create if not):

```bash
gh label create epic --color 6f42c1 --description "Parent epic issue" 2>/dev/null || true
gh label create task --color 0e8a16 --description "Implementation task" 2>/dev/null || true
gh label create sprint-ready --color 1d76db --description "Refined and ready for sprint" 2>/dev/null || true
```
```

### Verification

```bash
grep "Phase 3" skills/write-plan/SKILL.md
grep "gh issue create" skills/write-plan/SKILL.md
grep "Implementation Tasks" skills/write-plan/SKILL.md
```

### Done When

- [ ] Configuration loading documented
- [ ] Task issue creation command with full template
- [ ] Project item-add command included
- [ ] Epic update with task list documented
- [ ] Output summary format defined
- [ ] Label creation commands included

---

## Task 9: Create Brainstorm Command - Basic Structure

**Objective:** Create the command file that orchestrates brainstorm and write-plan skills.

**Time:** 20 minutes

### File to Create

`commands/brainstorm.md`

### Content

```markdown
---
allowed-tools: Read, Bash(gh:*)
description: Interactive design refinement using Socratic method
---

# Brainstorm Command

Start an interactive ideation session to transform a feature idea into a well-designed Epic with implementation tasks.

## Overview

This command orchestrates two skills:
1. **brainstorm** - Refine the idea through questions and expert consultation
2. **write-plan** - Generate granular implementation tasks (optional)

## Prerequisites

Check that configuration exists:
```bash
cat .scrum-claude.json 2>/dev/null || echo "ERROR: Run /agile:setup first"
```

## Usage

```
/agile:brainstorm [feature-idea]
```

**Examples:**
- `/agile:brainstorm Add user authentication with OAuth`
- `/agile:brainstorm Implement real-time notifications`
- `/agile:brainstorm Create admin dashboard for analytics`

## Session Flow

### Step 1: Capture Initial Idea

If argument provided:
> "Let's design: **[feature-idea]**"

If no argument:
> "What feature or idea would you like to brainstorm?"

### Step 2: Execute Brainstorm Skill

Follow the brainstorm skill process:
1. **Phase 1:** Ask clarifying questions (one at a time)
2. **Phase 2:** Consult relevant agents (Tech Lead, Security, DevOps)
3. **Phase 3:** Present design and create Epic

See: `skills/brainstorm/SKILL.md`

### Step 3: Checkpoint

After Epic creation:
> "Epic #<number> has been created.
>
> Would you like me to generate an implementation plan with granular tasks?
> This will create individual issues for each step, following TDD practices.
>
> (yes/no)"

### Step 4: Execute Write-Plan Skill (if yes)

If user chooses to continue:

Follow the write-plan skill process:
1. **Phase 1:** Analyze Epic content
2. **Phase 2:** Generate granular tasks
3. **Phase 3:** Create sub-issues in GitHub

See: `skills/write-plan/SKILL.md`

## Session End

### If planning completed:
```
Brainstorm session complete!

Epic: #<epic-number> - [Epic] <title>
Tasks created: <count>
Estimated effort: <hours>

The tasks are marked as "sprint-ready" and can be added to a sprint
using /agile:sprint-planning.
```

### If stopped after Epic:
```
Brainstorm session complete!

Epic: #<epic-number> - [Epic] <title>

When you're ready to create implementation tasks, run:
/agile:brainstorm continue #<epic-number>
```
```

### Verification

```bash
cat commands/brainstorm.md | head -20
grep "allowed-tools" commands/brainstorm.md
grep "brainstorm/SKILL.md" commands/brainstorm.md
```

### Done When

- [ ] Command file exists at `commands/brainstorm.md`
- [ ] Valid YAML frontmatter with allowed-tools
- [ ] Usage examples documented
- [ ] Session flow with 4 steps documented
- [ ] References to both skills included
- [ ] Checkpoint between skills documented

---

## Task 10: Update Plugin Configuration

**Objective:** Register the new command and skills in the plugin.json.

**Time:** 15 minutes

### File to Modify

`plugin.json`

### Changes

Add to the `skills` array:
```json
{
  "name": "brainstorm",
  "path": "skills/brainstorm/SKILL.md",
  "description": "Use when creating or developing, before writing code or implementation plans - refines rough ideas into fully-formed designs through collaborative questioning, alternative exploration, and incremental validation. Don't use during clear 'mechanical' processes"
}
```

```json
{
  "name": "write-plan",
  "path": "skills/write-plan/SKILL.md",
  "description": "Create detailed implementation plan with bite-sized tasks. Use after brainstorming or when breaking down Epics into actionable work items."
}
```

Add to the `commands` array:
```json
{
  "name": "brainstorm",
  "path": "commands/brainstorm.md",
  "description": "Interactive design refinement using Socratic method"
}
```

### Verification

```bash
cat plugin.json | jq '.skills[] | select(.name == "brainstorm")'
cat plugin.json | jq '.skills[] | select(.name == "write-plan")'
cat plugin.json | jq '.commands[] | select(.name == "brainstorm")'
```

### Done When

- [ ] Both skills registered in `plugin.json`
- [ ] Command registered in `plugin.json`
- [ ] `jq` validation passes without errors
- [ ] Plugin still valid JSON

---

## Task 11: Manual Testing - Brainstorm Flow

**Objective:** Test the complete brainstorm workflow end-to-end.

**Time:** 30-45 minutes

### Test Cases

#### Test 1: Basic Brainstorm Session

1. Run `/agile:brainstorm Add user password reset functionality`
2. Answer Phase 1 questions
3. Verify agent consultation happens for relevant agents
4. Confirm Epic is created in GitHub
5. Check Epic has all required sections

**Expected Output:**
- Epic created with proper template
- Epic added to project board
- Checkpoint question appears

#### Test 2: Continue to Planning

1. Answer "yes" to checkpoint
2. Verify write-plan skill activates
3. Check tasks are generated with TDD structure
4. Confirm tasks are created as issues
5. Verify Epic is updated with task list

**Expected Output:**
- Multiple task issues created
- Each task has TDD steps
- Epic body updated with task links
- Summary shows total time estimate

#### Test 3: Stop After Epic

1. Run another brainstorm session
2. Answer "no" to checkpoint
3. Verify session ends gracefully
4. Check continuation instructions are shown

**Expected Output:**
- Session ends without creating tasks
- Instructions for later continuation displayed

#### Test 4: Edge Cases

1. Test with minimal input (short feature description)
2. Test with complex input (multiple requirements)
3. Test cancellation mid-session

### Verification Checklist

```bash
# Check Epic exists
gh issue list --label epic --limit 5

# Check tasks exist
gh issue list --label task --limit 10

# Check project board
gh project item-list <PROJECT_NUM> --owner <OWNER> --format json | jq '.items | length'
```

### Done When

- [ ] All 4 test cases pass
- [ ] Epics created with correct format
- [ ] Tasks created with TDD structure
- [ ] Project board updated correctly
- [ ] No errors in console during execution
- [ ] Documentation matches actual behavior

---

## Summary

| Task | Time | Status |
|------|------|--------|
| 1. Create directory structure | 10 min | [ ] |
| 2. Brainstorm skill - frontmatter | 15 min | [ ] |
| 3. Brainstorm skill - Phase 1 | 20 min | [ ] |
| 4. Brainstorm skill - Phase 2 | 25 min | [ ] |
| 5. Brainstorm skill - Phase 3 | 25 min | [ ] |
| 6. Write-plan skill - frontmatter & Phase 1 | 20 min | [ ] |
| 7. Write-plan skill - Phase 2 | 25 min | [ ] |
| 8. Write-plan skill - Phase 3 | 25 min | [ ] |
| 9. Brainstorm command | 20 min | [ ] |
| 10. Plugin configuration | 15 min | [ ] |
| 11. Manual testing | 45 min | [ ] |
| **Total** | **~4 hours** | |

---

## Dependencies

```
Task 1 (directories)
   ├── Task 2, 3, 4, 5 (brainstorm skill) - sequential
   └── Task 6, 7, 8 (write-plan skill) - sequential

Task 5 + Task 8
   └── Task 9 (command) - needs both skills

Task 2-9
   └── Task 10 (plugin.json) - needs all files

Task 1-10
   └── Task 11 (testing) - needs everything
```

Tasks 2-5 and 6-8 can be done in parallel.

---

## Notes

- Follow existing skill format from `tdd-workflow/SKILL.md` and `comment-issue/SKILL.md`
- Use `gh` CLI exclusively for GitHub operations
- All tasks use TDD approach where applicable
- Each task should be independently completable
- Verify after each task before proceeding
