---
name: discover
description: Scan project documentation and collaboratively import items into GitHub Projects. Uses Product Owner agent to analyze files, identify work items, and create issues ready for refinement. Supports interactive, batch, and auto modes.
tools: Read, Write, Bash, Glob, Grep
agent: product-owner
---

# Discover Skill

Import existing project documentation into GitHub Projects as issues, preparing them for refinement.

## Overview

### Purpose
- Scan configured source locations for documentation files
- Use Product Owner agent to analyze content and identify potential work items
- Collaboratively determine with the user what becomes an Epic, Task, or is skipped
- Create issues in GitHub Projects with appropriate labels
- Prepare items for the refinement workflow

### When to Use
- Onboarding a project to scrum-claude
- Importing existing feature specs, requirements, or roadmaps
- Converting documentation to actionable work items
- Populating a new project board with backlog items

### Output
- GitHub issues with `discovered` label
- Epics and Tasks created from documentation
- Summary of processed items
- Suggested next step: `/agile:refinement`

---

## Phase 1: Configuration Check

### Step 1: Check for Existing Configuration

```bash
cat .scrum-claude.json 2>/dev/null | jq -r '.discover // empty'
```

### Step 2: Configuration Present

If configuration exists, validate and proceed:

```
PO: "Found discover configuration:
    - Sources: docs/specs/, ROADMAP.md
    - Pattern: **/*.md
    - Mode: interactive

    Ready to start scanning?"
```

### Step 3: No Configuration - Natural Language Dialog

If no `discover` section in `.scrum-claude.json`:

```
PO: "Hi! I'm the Product Owner and I'll help you import your existing
    documentation into the project board.

    I don't see a discover configuration yet. Where should I look for
    your project documentation?

    Common locations include:
    - docs/ folder
    - specs/ or requirements/ folders
    - ROADMAP.md, TODO.md, or BACKLOG.md files

    Just describe where your docs are and I'll set it up!"

User: "We have feature specs in docs/specs and a roadmap at ROADMAP.md"

PO: "Perfect! I'll configure discovery to scan:

    Sources:
    - docs/specs/ (all .md files)
    - ROADMAP.md

    Ignore patterns:
    - **/archive/**
    - **/_old/**

    Want me to save this configuration for future use? (y/n)"

User: "y"

PO: "Configuration saved to .scrum-claude.json"
```

### Step 4: Infer Configuration from Response

Parse user's natural language into configuration:

| User Says | Inferred Config |
|-----------|-----------------|
| "docs folder" | `sources: ["docs/"]` |
| "specs and requirements" | `sources: ["specs/", "requirements/"]` |
| "ROADMAP.md" | `sources: ["ROADMAP.md"]` |
| "everything in docs/features" | `sources: ["docs/features/"]` |

### Step 5: Save Configuration (if requested)

```bash
# Read current config
current=$(cat .scrum-claude.json)

# Merge discover section
updated=$(echo "$current" | jq '. + {
  "discover": {
    "sources": ["docs/specs/", "ROADMAP.md"],
    "pattern": "**/*.md",
    "ignore": ["**/archive/**", "**/_old/**"],
    "mode": "interactive",
    "labels": {
      "epic": "epic",
      "task": "task",
      "discovered": "discovered"
    }
  }
}')

# Write updated config
echo "$updated" > .scrum-claude.json
```

### Step 6: Select Mode

```
PO: "Which mode would you prefer?

    1. Interactive - I'll show you each file and we'll decide together
    2. Batch - I'll scan everything first, then show you a summary
    3. Auto - I'll make the decisions and show you the results

    What works best for you?"
```

---

## Phase 2: File Discovery

### Step 1: Expand Source Paths

For each source in configuration:
- If directory: apply glob pattern
- If file: include directly
- Apply ignore patterns

```bash
# Example: Find all markdown files in sources
find docs/specs/ -name "*.md" 2>/dev/null | grep -v "archive" | grep -v "_old"

# Check individual files
test -f ROADMAP.md && echo "ROADMAP.md"
test -f TODO.md && echo "TODO.md"
test -f BACKLOG.md && echo "BACKLOG.md"
```

### Step 2: Build File List

```
PO: "Found 8 files to analyze:
    - docs/specs/authentication.md
    - docs/specs/billing.md
    - docs/specs/notifications.md
    - docs/specs/user-profile.md
    - docs/specs/reporting.md
    - docs/specs/integrations.md
    - docs/specs/admin-panel.md
    - ROADMAP.md

    Let's start with the first one..."
```

### Step 3: Handle Empty Results

```
PO: "I scanned the configured sources but didn't find any documentation files.

    Checked:
    - docs/ (folder doesn't exist)
    - specs/ (folder is empty)
    - ROADMAP.md (file doesn't exist)

    Would you like to:
    1. Update the configuration with new paths
    2. Cancel discovery"
```

### Step 4: Handle Large Files

```
PO: "The file 'docs/complete-spec.md' is quite large (2500 lines).

    Would you prefer to:
    1. Analyze the full file (may take a moment)
    2. Focus on main headings only
    3. Skip this file"
```

---

## Phase 3: Processing Loop

### Mode Selection

Based on configured mode, execute one of three workflows:

### Interactive Mode

Process one file at a time with full user control:

```
FOR each file in discovered_files:

  1. Read file content
  2. Analyze and identify items
  3. Present findings to user
  4. Wait for user decision per item
  5. Create approved items
  6. Show file summary
  7. Ask to continue

END FOR
```

**Interactive Flow Example:**

```
PO: "Analyzing: docs/specs/authentication.md

    ## File Summary
    This document describes the authentication system requirements
    including OAuth2, session management, and password handling.

    ## What I Found

    ### Main Topic (potential Epic)
    'User Authentication System'

    ### Sections (potential Tasks)
    1. 'OAuth2 Provider Integration' - Detailed specs for Google/GitHub OAuth
    2. 'Session Management' - JWT tokens, refresh logic, expiration
    3. 'Password Reset Flow' - Email verification, secure token generation
    4. 'Two-Factor Authentication' - TOTP setup and verification

    ### Inline TODOs Found
    5. 'Add rate limiting to prevent brute force' (line 45)
    6. 'Consider biometric authentication for mobile' (line 78)

    ---

    How would you like to proceed?

    [E] Create as Epic with sub-tasks (all 6 items)
    [T] Create as individual Tasks only (6 tasks)
    [P] Pick specific items to create
    [S] Skip this file
    [V] View full file content
    [?] Help me decide"
```

**Pick Mode (P) Flow:**

```
User: "P"

PO: "Let's go through each item. For each one, tell me:
    - [E] Make it an Epic
    - [T] Make it a Task
    - [S] Skip
    - [Q] Edit the title/description

    1. 'User Authentication System' (main topic)"

User: "E"

PO: "Got it - Epic! This will be the parent for related tasks.

    2. 'OAuth2 Provider Integration'"

User: "T"

PO: "Task, linked to the Epic.

    3. 'Session Management'"

User: "T"

PO: "Task.
    ..."
```

### Batch Mode

Scan all files first, present summary, then allow drill-down:

```
1. Scan all files
2. Build summary table
3. Present totals
4. Offer options: Accept all, Dive into specific, Exclude, Review interactively

IF user dives into file:
  Switch to interactive mode for that file

IF user accepts all:
  Create all suggested items
```

**Batch Flow Example:**

```
PO: "Scanning all 8 files in batch mode...

    ## Discovery Summary

    | File | Epics | Tasks | TODOs | Suggested Action |
    |------|-------|-------|-------|------------------|
    | authentication.md | 1 | 4 | 2 | Create Epic + Tasks |
    | billing.md | 1 | 3 | 0 | Create Epic + Tasks |
    | notifications.md | 0 | 5 | 1 | Create Tasks only |
    | user-profile.md | 0 | 2 | 0 | Create Tasks only |
    | reporting.md | 1 | 6 | 3 | Create Epic + Tasks |
    | integrations.md | 1 | 8 | 0 | Create Epic + Tasks |
    | admin-panel.md | 1 | 4 | 2 | Create Epic + Tasks |
    | ROADMAP.md | 3 | 12 | 0 | Create Epics + Tasks |

    **Totals:** 8 Epics, 44 Tasks, 8 TODOs identified

    What would you like to do?

    [A] Accept all and create everything
    [D] Dive into specific file(s) to review
    [E] Exclude certain files
    [R] Review each file interactively
    [X] Cancel discovery"

User: "D authentication.md"

PO: "[Shows interactive analysis for authentication.md]"
```

### Auto Mode

PO processes all files autonomously, user sees only final summary:

```
1. Scan all files
2. Apply default decisions (headings → Epics, sub-sections → Tasks)
3. Skip TODOs and unclear items
4. Create all items
5. Show final summary only
```

**Auto Flow Example:**

```
PO: "Running discovery in auto mode...

    Scanning 8 files...
    [========================================] 100%

    ## Auto-Discovery Complete

    ### Created Items

    | # | Type | Title | Source | Labels |
    |---|------|-------|--------|--------|
    | #101 | Epic | User Authentication System | authentication.md | discovered, epic |
    | #102 | Task | OAuth2 Provider Integration | authentication.md | discovered, task |
    | #103 | Task | Session Management | authentication.md | discovered, task |
    | ... | ... | ... | ... | ... |

    ### Statistics
    - Files processed: 8
    - Epics created: 7
    - Tasks created: 38
    - Items skipped: 12 (TODOs, duplicates)
    - Potential duplicates merged: 3

    ### Items Requiring Attention
    These items might need manual review:
    - #115 'API Integration' - vague title, consider splitting
    - #118 'Performance' - might be too broad

    ---

    All items are labeled 'discovered' and ready for refinement.

    Suggested next step: /agile:refinement"
```

---

## Phase 4: Item Creation

### Step 1: Item Detection

The PO agent analyzes each file looking for:

| Pattern | Detection |
|---------|-----------|
| `# Heading` | Potential Epic (main topic) |
| `## Subheading` | Potential Task |
| `- [ ] Item` | Task checklist item |
| `As a ... I want ... So that` | User story |
| `TODO:` / `FIXME:` | Inline task (lower priority) |
| `REQ-xxx` / `FEAT-xxx` | Requirement identifier |
| Tables with features | Multiple items |

**Important:** Detection is collaborative, not automatic. PO presents findings and user decides.

### Step 2: Check for Duplicates

Before creating each item:

```bash
# Get existing project items
gh project item-list $PROJECT_NUM --owner "$OWNER" --format json \
  | jq -r '.items[].content.title' \
  | grep -i "<partial_title>"
```

**Duplicate Found Dialog:**

```
PO: "I found a potentially similar item already in the project:

    Existing: 'User Authentication' (#42, Status: In Progress)
    New:      'User Authentication System'

    What would you like to do?
    1. Skip (don't create duplicate)
    2. Create anyway (items are different)
    3. View existing item details"
```

### Step 3: Create Epic

```bash
gh issue create \
  --title "Epic: User Authentication System" \
  --body "$(cat <<'EOF'
## Overview
[First paragraph or summary from source document]

## Source
Discovered from: `docs/specs/authentication.md` (lines 1-150)

## Identified Components
- [ ] OAuth2 Provider Integration
- [ ] Session Management
- [ ] Password Reset Flow
- [ ] Two-Factor Authentication

## Original Content
<details>
<summary>View original documentation section</summary>

[original_content]

</details>

---
*Imported via /agile:discover on 2024-01-15*
EOF
)" \
  --label "discovered,epic"

# Add to GitHub Project
gh project item-add $PROJECT_NUM --owner "$OWNER" --url <issue-url>
```

### Step 4: Create Task

```bash
gh issue create \
  --title "OAuth2 Provider Integration" \
  --body "$(cat <<'EOF'
## Context
[Relevant context from source document]

## Source
Discovered from: `docs/specs/authentication.md` (line 25)

## Original Content
[Section content about OAuth2]

## Parent Epic
#101 User Authentication System

---
*Imported via /agile:discover on 2024-01-15*
EOF
)" \
  --label "discovered,task"

# Add to GitHub Project
gh project item-add $PROJECT_NUM --owner "$OWNER" --url <issue-url>
```

### Step 5: Link Tasks to Epic

After creating tasks, update Epic body with task references:

```bash
# Append task references to Epic
gh issue edit $EPIC_NUM --body "$(gh issue view $EPIC_NUM --json body -q .body)

## Implementation Tasks
- [ ] #102 - OAuth2 Provider Integration
- [ ] #103 - Session Management
- [ ] #104 - Password Reset Flow
- [ ] #105 - Two-Factor Authentication"
```

### Labels Applied

| Item Type | Labels Applied |
|-----------|----------------|
| Epic | `discovered`, `epic` |
| Task | `discovered`, `task` |

---

## Phase 5: Summary and Next Steps

### Session Summary

After processing all files:

```
PO: "## Discovery Complete!

    ### Summary

    | Metric | Count |
    |--------|-------|
    | Files processed | 8 |
    | Epics created | 7 |
    | Tasks created | 38 |
    | Items skipped | 12 |
    | Duplicates found | 3 |

    ### Created Items

    | # | Type | Title | Source |
    |---|------|-------|--------|
    | #101 | Epic | User Authentication System | authentication.md |
    | #102 | Task | OAuth2 Provider Integration | authentication.md |
    | #103 | Task | Session Management | authentication.md |
    | #104 | Task | Password Reset Flow | authentication.md |
    | #105 | Task | Two-Factor Authentication | authentication.md |
    | ... | ... | ... | ... |

    ### Skipped Items

    | Reason | Count | Examples |
    |--------|-------|----------|
    | TODO items | 8 | 'Add rate limiting...' |
    | User choice | 2 | 'Biometric authentication...' |
    | Duplicates | 2 | 'Password Reset' (existing #45) |

    ---

    All items are labeled 'discovered' and added to the project board.

    ### Next Steps

    1. **Refine items**: Run `/agile:refinement` to add acceptance criteria
    2. **Prioritize**: Review and order items in the backlog
    3. **Sprint planning**: Include refined items in your next sprint

    Suggested command: `/agile:refinement`"
```

### Output Templates

#### Epic Body Template

```markdown
## Overview
[First paragraph or summary from source document]

## Source
Discovered from: `{source_file}` (line {start_line}-{end_line})

## Identified Components
[List of sub-tasks if any were identified]

- [ ] {subtask_1}
- [ ] {subtask_2}
- [ ] {subtask_3}

## Original Content
<details>
<summary>View original documentation section</summary>

{original_content}

</details>

---
*Imported via /agile:discover on {date}*
```

#### Task Body Template

```markdown
## Context
[Relevant context from source document]

## Source
Discovered from: `{source_file}` (line {line_number})

## Original Content
{original_content}

## Parent Epic
{#epic_number} (if applicable)

---
*Imported via /agile:discover on {date}*
```

---

## Decision Trees

### File Processing Decision

```
Has file been processed before?
├── Yes → Skip (mention in summary)
└── No → Continue

Is file readable?
├── No → Log error, skip file
└── Yes → Continue

Is file > 2000 lines?
├── Yes → Ask user: Full/Headings only/Skip
└── No → Process normally
```

### Item Type Decision

```
Is this a main heading (# or ##)?
├── Yes → Suggest as Epic
└── No → Continue

Is this a subheading (### or lower)?
├── Yes → Suggest as Task
└── No → Continue

Is this a list item with checkbox?
├── Yes → Suggest as Task
└── No → Continue

Is this a TODO/FIXME comment?
├── Yes → Suggest as low-priority Task (often skip)
└── No → Not an item
```

### Duplicate Handling Decision

```
Found potential duplicate?
├── Yes
│   └── Ask user:
│       ├── Skip → Don't create
│       ├── Create anyway → Create with note
│       └── View existing → Show details, then ask again
└── No → Create item
```

---

## Edge Cases

### 1. Empty Sources

```
PO: "I scanned the configured sources but didn't find any documentation files.

    Checked:
    - docs/ (folder doesn't exist)
    - specs/ (folder is empty)
    - ROADMAP.md (file doesn't exist)

    Would you like to:
    1. Update the configuration with new paths
    2. Cancel discovery"
```

### 2. Non-Markdown Files

```
PO: "I found some non-markdown files in the sources:
    - docs/architecture.pdf
    - specs/requirements.docx

    I can only process .md files currently.
    Consider converting these to markdown format."
```

### 3. GitHub API Rate Limiting

```
PO: "I'm hitting GitHub's rate limit.

    Created so far: 25 items
    Remaining: 15 items

    Options:
    1. Wait 60 seconds and continue
    2. Save progress and resume later
    3. Stop here"
```

### 4. File Read Errors

```
PO: "I couldn't read 'docs/specs/private.md' (permission denied).
    Skipping this file and continuing with the rest."
```

### 5. Ambiguous Item Types

```
PO: "I'm not sure about this item from ROADMAP.md:

    'Q1 2024: Major Platform Overhaul'

    This could be:
    - An Epic (it's a large initiative)
    - A Milestone marker (not really actionable)

    What do you think? [E]pic / [S]kip / [?] More context"
```

---

## Integration

### Flow to Refinement

```
/agile:discover
      |
      v
[Creates issues with 'discovered' label]
      |
      v
/agile:refinement
      |
      v
[Filters for items with 'discovered' label that lack 'refined']
[Proceeds with normal refinement flow]
```

### Status Integration

The `/agile:status` command shows discovered items:

```
## Backlog Overview
- 12 items discovered (pending refinement)
- 8 items refined (ready for sprint)
- 3 items in current sprint
```

### Metrics Integration

Track discovery metrics in `/agile:metrics`:

```
## Discovery History
| Date | Files | Epics | Tasks | Duplicates |
|------|-------|-------|-------|------------|
| 2024-01-15 | 8 | 7 | 38 | 3 |
```

---

## GitHub Commands Reference

```bash
# List project items
gh project item-list {number} --owner {owner} --format json --limit 100

# Create issue
gh issue create --title "..." --body "..." --label "..."

# Add issue to project
gh project item-add {number} --owner {owner} --url {issue_url}

# Search for duplicates
gh issue list --search "in:title {search_term}" --json number,title

# Add label to issue
gh issue edit {number} --add-label "discovered"

# Get project configuration
source "$CLAUDE_PLUGIN_ROOT/scripts/config.sh"
PROJECT_NUM=$(get_project_number)
OWNER=$(get_project_owner)
```

---

## Best Practices

### During Configuration
- Accept natural language descriptions of doc locations
- Offer sensible defaults for ignore patterns
- Always offer to save configuration

### During Analysis
- Present clear summaries of each file
- Group related items logically
- Distinguish between main topics (Epics) and sub-items (Tasks)
- Flag TODOs separately (often lower priority)

### During Creation
- Check for duplicates before creating
- Apply consistent labels
- Link tasks to parent Epics
- Include source reference in issue body

### During Summary
- Provide actionable statistics
- Show both created and skipped items
- Suggest logical next step (refinement)
