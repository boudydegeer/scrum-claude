# Design: `/agile:discover` Command

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Import existing project documentation into GitHub Projects as issues, preparing them for refinement

**Architecture:** New command (`/agile:discover`) + skill (`discover`) led by Product Owner agent, with configurable interaction modes and collaborative item detection

**Tech Stack:** GitHub CLI (gh), GitHub Projects, Product Owner agent, existing configuration system

---

## Overview and Motivation

### Problem Statement

Many projects have existing documentation scattered across various files:
- Feature specs in `docs/`
- Requirements in `specs/` or `requirements/`
- Roadmaps in `ROADMAP.md`
- Todo lists in `TODO.md` or `BACKLOG.md`

When adopting scrum-claude, teams need a way to import this existing documentation into GitHub Projects as issues that can then be refined and prioritized.

### Solution

Create a `/agile:discover` command that:
1. Scans configured source locations for documentation files
2. Uses the Product Owner agent to analyze content and identify potential work items
3. Collaboratively determines with the user what becomes an Epic, Task, or is skipped
4. Creates issues in GitHub Projects with appropriate labels
5. Prepares items for the refinement workflow

### Key Design Principles

| Principle | Choice |
|-----------|--------|
| Item detection | Collaborative, not rigid parsing rules |
| Agent leadership | Product Owner drives the process |
| Duplicate handling | Best effort with user confirmation |
| User control | Three modes: interactive, batch, auto |
| Configuration | Optional - infer from natural language if missing |

---

## Configuration Schema

### New Section in `.scrum-claude.json`

```json
{
  "discover": {
    "sources": ["docs/", "specs/", "requirements/", "ROADMAP.md", "TODO.md", "BACKLOG.md"],
    "pattern": "**/*.md",
    "ignore": ["**/archive/**", "**/_old/**", "**/node_modules/**"],
    "mode": "interactive",
    "labels": {
      "epic": "epic",
      "task": "task",
      "discovered": "discovered"
    }
  }
}
```

### Configuration Fields

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `sources` | string[] | `["docs/", "specs/", "requirements/", "ROADMAP.md", "TODO.md", "BACKLOG.md"]` | Folders and files to scan for documentation |
| `pattern` | string | `"**/*.md"` | Glob pattern for file matching within source folders |
| `ignore` | string[] | `["**/archive/**", "**/_old/**"]` | Patterns to exclude from scanning |
| `mode` | enum | `"interactive"` | Interaction mode: `interactive`, `batch`, or `auto` |
| `labels.epic` | string | `"epic"` | Label to apply to created Epics |
| `labels.task` | string | `"task"` | Label to apply to created Tasks |
| `labels.discovered` | string | `"discovered"` | Label to mark items as imported via discover |

### Schema Extension for `scrum-claude.schema.json`

```json
{
  "discover": {
    "type": "object",
    "description": "Configuration for the /agile:discover command to import existing documentation",
    "properties": {
      "sources": {
        "type": "array",
        "items": { "type": "string" },
        "default": ["docs/", "specs/", "requirements/", "ROADMAP.md", "TODO.md", "BACKLOG.md"],
        "description": "Folders and specific files to scan for documentation"
      },
      "pattern": {
        "type": "string",
        "default": "**/*.md",
        "description": "Glob pattern for file matching within source folders"
      },
      "ignore": {
        "type": "array",
        "items": { "type": "string" },
        "default": ["**/archive/**", "**/_old/**"],
        "description": "Patterns to exclude from scanning"
      },
      "mode": {
        "type": "string",
        "enum": ["interactive", "batch", "auto"],
        "default": "interactive",
        "description": "Interaction mode for item processing"
      },
      "labels": {
        "type": "object",
        "description": "Labels to apply to created items",
        "properties": {
          "epic": { "type": "string", "default": "epic" },
          "task": { "type": "string", "default": "task" },
          "discovered": { "type": "string", "default": "discovered" }
        }
      }
    }
  }
}
```

---

## Detailed Flow

### High-Level Flow Diagram

```
/agile:discover [options]
         |
         v
+------------------+
| Check for config |
+------------------+
         |
    Has config?
    /         \
   No          Yes
   |            |
   v            |
+------------------+     |
| PO asks user in  |     |
| natural language |     |
| -> Infer config  |     |
| -> Offer to save |     |
+------------------+     |
         |               |
         v               v
+------------------------+
| Scan sources for files |
| matching pattern       |
| (excluding ignore)     |
+------------------------+
         |
         v
+------------------------+
| Select mode behavior:  |
| - interactive          |
| - batch                |
| - auto                 |
+------------------------+
         |
    Based on mode
    /     |      \
   v      v       v
+-------+-------+-------+
|inter- |batch: |auto:  |
|active:|summary|PO     |
|one by |first, |decides|
|one    |then   |all    |
+-------+-------+-------+
         |
         v (for each file)
+------------------------+
| PO reads file content  |
| Identifies potential   |
| items (headings, etc.) |
+------------------------+
         |
         v
+------------------------+
| Present findings       |
| (skip in auto mode)    |
+------------------------+
         |
         v
+------------------------+
| User decides per item: |
| - Create Epic          |
| - Create Task(s)       |
| - Skip                 |
| - Edit before create   |
+------------------------+
         |
         v
+------------------------+
| Check for duplicates   |
| in GitHub Project      |
+------------------------+
         |
    Duplicate found?
    /           \
   Yes           No
   |              |
   v              |
+------------------+    |
| Ask user:        |    |
| - Skip           |    |
| - Create anyway  |    |
| - Merge          |    |
+------------------+    |
         |              |
         v              v
+------------------------+
| Create issue in        |
| GitHub Project         |
| Apply labels           |
+------------------------+
         |
         v
+------------------------+
| Show final summary:    |
| - X created            |
| - Y skipped            |
| - Z duplicates         |
| Detailed table         |
+------------------------+
         |
         v
+------------------------+
| Suggest next step:     |
| /agile:refinement      |
+------------------------+
```

---

## Command Definition

### File: `commands/discover.md`

```markdown
---
allowed-tools: Read, Write, Bash(gh:*), Glob, Grep
description: Import existing documentation into GitHub Projects as issues for refinement
---

# Discover Documentation

Import existing project documentation into GitHub Projects as issues.

## Usage

```
/agile:discover [options]
```

## Options

- `--mode <mode>`: Override interaction mode (interactive|batch|auto)
- `--dry-run`: Show what would be created without actually creating issues
- `--sources <paths>`: Override source paths (comma-separated)

## Process

This command is led by the Product Owner agent who:
1. Scans configured sources for documentation files
2. Analyzes each file to identify potential work items
3. Collaborates with user to determine item types
4. Creates issues in GitHub Projects
5. Prepares items for refinement

## Prerequisites

Check configuration exists:
!`cat .scrum-claude.json 2>/dev/null || echo "NO_CONFIG"`

If NO_CONFIG, invoke configuration dialog (see below).

## Load Configuration

```bash
source "$CLAUDE_PLUGIN_ROOT/scripts/config.sh"
PROJECT_NUM=$(get_project_number)
OWNER=$(get_project_owner)
```

## Invoke Discovery Skill

See: `/skills/discover/SKILL.md`

## Example Session

See detailed examples in skill documentation.
```

---

## Skill Definition

### File: `skills/discover/SKILL.md`

```markdown
---
name: discover
description: Scan documentation and import items to GitHub Projects
tools: Read, Write, Bash, Glob, Grep
agent: product-owner
---

# Discover Skill

## Purpose

Scan project documentation and collaboratively identify work items to import into GitHub Projects.

## Phases

### Phase 1: Configuration Check

1. Attempt to load `discover` config from `.scrum-claude.json`
2. If not present, enter Configuration Dialog (see below)
3. Validate configuration values

### Phase 2: File Discovery

1. Expand source paths (folders + individual files)
2. Apply glob pattern to folders
3. Exclude files matching ignore patterns
4. Build list of files to process

```bash
# Example file discovery
find docs/ specs/ -name "*.md" | grep -v "archive" | grep -v "_old"
```

### Phase 3: Processing Loop

Based on configured mode:

#### Interactive Mode
- Process one file at a time
- Show file content and PO analysis
- Wait for user decision per item
- Maximum user control

#### Batch Mode
- Scan all files first
- Present summary table
- User can: accept all, dive into specific files, or skip all
- Balance of speed and control

#### Auto Mode
- PO processes all files autonomously
- Creates items based on best judgment
- User sees only final summary
- Fastest, least control

### Phase 4: Item Creation

For each approved item:
1. Check for duplicates (see Duplicate Detection)
2. Create issue via `gh issue create`
3. Apply labels (`discovered`, plus `epic` or `task`)
4. Record in session log

### Phase 5: Summary and Next Steps

Generate and display:
- Summary statistics
- Detailed results table
- Suggested next action

## Configuration Dialog

When no `discover` configuration exists:

```
PO: "I noticed you haven't configured documentation discovery yet.
    Where are your project docs, specs, or requirements located?

    For example, you might say:
    - 'Everything is in the docs folder'
    - 'We have specs/ for technical docs and ROADMAP.md'
    - 'Check docs/, requirements/, and TODO.md'"

User: "Our docs are in docs/features/ and we have a BACKLOG.md file"

PO: "Got it! I'll configure discovery to scan:
    - docs/features/ (for *.md files)
    - BACKLOG.md

    I'll ignore any archive folders by default.

    Would you like me to save this configuration? (yes/no)"
```

Inferred configuration:
```json
{
  "discover": {
    "sources": ["docs/features/", "BACKLOG.md"],
    "pattern": "**/*.md",
    "ignore": ["**/archive/**"],
    "mode": "interactive"
  }
}
```

## Item Detection

The PO agent analyzes each file looking for:
- Markdown headings (potential feature titles)
- Numbered or bulleted lists (potential tasks)
- User story patterns ("As a...", "I want...", "So that...")
- TODO/FIXME comments
- Requirement patterns (REQ-xxx, FEAT-xxx)
- Tables with feature/task rows

**Important:** Detection is NOT automatic parsing. The PO presents findings and the user decides.

### Example Analysis

```
PO: "I've analyzed 'docs/features/authentication.md'. Here's what I found:

    ## Potential Epic
    - 'User Authentication System' (from main heading)

    ## Potential Tasks (from subheadings)
    1. 'OAuth2 Integration'
    2. 'Session Management'
    3. 'Password Reset Flow'

    ## Potential Tasks (from TODO items)
    4. 'Add rate limiting to login endpoint'
    5. 'Implement remember me checkbox'

    What would you like to do?
    1. Create Epic 'User Authentication System' with 5 sub-tasks
    2. Create individual tasks (no Epic)
    3. Pick specific items to create
    4. Skip this file
    5. Let me edit titles before creating"
```

## Duplicate Detection

Before creating each item:

```bash
# Search for similar titles in GitHub Project
gh project item-list $PROJECT_NUM --owner "$OWNER" --format json \
  | jq -r '.items[].content.title' \
  | grep -i "<partial_title>"
```

If potential duplicate found:

```
PO: "I found a potentially similar item already in the project:

    Existing: 'User Authentication' (#42, Status: In Progress)
    New:      'User Authentication System'

    What would you like to do?
    1. Skip (don't create duplicate)
    2. Create anyway (items are different)
    3. View existing item details"
```

## Labels

Applied labels per item type:

| Item Type | Labels Applied |
|-----------|----------------|
| Epic | `discovered`, `epic` |
| Task | `discovered`, `task` |

Labels are configurable via `discover.labels` in configuration.

## GitHub Commands

```bash
# Create Epic
gh issue create \
  --title "Epic: User Authentication System" \
  --body "$(cat <<'EOF'
Discovered from: docs/features/authentication.md

## Description
[Content from documentation]

## Identified Sub-tasks
- [ ] OAuth2 Integration
- [ ] Session Management
- [ ] Password Reset Flow

---
*Imported via /agile:discover*
EOF
)" \
  --label "discovered,epic"

# Create Task
gh issue create \
  --title "OAuth2 Integration" \
  --body "$(cat <<'EOF'
Discovered from: docs/features/authentication.md

## Context
[Relevant section from documentation]

---
*Imported via /agile:discover*
*Parent Epic: #XX (if applicable)*
EOF
)" \
  --label "discovered,task"

# Add to GitHub Project
gh project item-add $PROJECT_NUM --owner "$OWNER" --url <issue-url>
```
```

---

## PO Agent Dialogue Examples

### Configuration Dialog (No Config)

```
User: /agile:discover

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

PO: "Configuration saved to .scrum-claude.json

    Ready to start discovery! Which mode would you prefer?

    1. Interactive - I'll show you each file and we'll decide together
    2. Batch - I'll scan everything first, then show you a summary
    3. Auto - I'll make the decisions and show you the results

    What works best for you?"

User: "interactive"

PO: "Great choice for a first run! Let me scan for files...

    Found 8 files to analyze:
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

### Interactive File Analysis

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

    4. 'Password Reset Flow'"

User: "T"

PO: "Task.

    5. 'Two-Factor Authentication'"

User: "T"

PO: "Task.

    6. 'Add rate limiting to prevent brute force' (from TODO)"

User: "S"

PO: "Skipping - that's a good call, it's quite specific.

    7. 'Consider biometric authentication for mobile' (from TODO)"

User: "S"

PO: "Skipping the research item.

    ---

    Summary for this file:
    - 1 Epic: 'User Authentication System'
    - 4 Tasks: OAuth2, Session, Password Reset, 2FA
    - 2 Skipped

    Ready to create these items? (y/n/edit)"

User: "y"

PO: "Creating items...

    [+] Epic #101: User Authentication System
        Labels: discovered, epic

    Checking for duplicates before creating tasks...

    [+] Task #102: OAuth2 Provider Integration
        Labels: discovered, task
        Linked to Epic #101

    [+] Task #103: Session Management
        Labels: discovered, task
        Linked to Epic #101

    [!] Potential duplicate found for 'Password Reset Flow'
        Existing: 'Password Reset' (#45) - Status: Backlog

        [C] Create anyway (different scope)
        [S] Skip (use existing)
        [V] View existing #45"

User: "S"

PO: "Skipping - we'll use the existing item.

    [+] Task #104: Two-Factor Authentication
        Labels: discovered, task
        Linked to Epic #101

    ---

    Done with authentication.md!
    Created: 1 Epic, 3 Tasks
    Skipped: 2 TODOs, 1 duplicate

    Continue to next file? (y/n/jump to)"
```

### Batch Mode Summary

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

### Auto Mode Output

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

### 2. Very Large Files

```
PO: "The file 'docs/complete-spec.md' is quite large (2500 lines).

    Would you prefer to:
    1. Analyze the full file (may take a moment)
    2. Focus on main headings only
    3. Skip this file"
```

### 3. Non-Markdown Files

```
PO: "I found some non-markdown files in the sources:
    - docs/architecture.pdf
    - specs/requirements.docx

    I can only process .md files currently.
    Consider converting these to markdown format."
```

### 4. GitHub API Rate Limiting

```
PO: "I'm hitting GitHub's rate limit.

    Created so far: 25 items
    Remaining: 15 items

    Options:
    1. Wait 60 seconds and continue
    2. Save progress and resume later
    3. Stop here"
```

### 5. File Read Errors

```
PO: "I couldn't read 'docs/specs/private.md' (permission denied).
    Skipping this file and continuing with the rest."
```

### 6. Ambiguous Item Types

```
PO: "I'm not sure about this item from ROADMAP.md:

    'Q1 2024: Major Platform Overhaul'

    This could be:
    - An Epic (it's a large initiative)
    - A Milestone marker (not really actionable)

    What do you think? [E]pic / [S]kip / [?] More context"
```

---

## Integration with Existing Commands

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

The `/agile:status` command should show discovered items:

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

## Output Templates

### Issue Body Template (Epic)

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

### Issue Body Template (Task)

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

### Summary Table Format

```markdown
## Discovery Results

| # | Type | Title | Source | Status |
|---|------|-------|--------|--------|
| #101 | Epic | User Auth | auth.md | Created |
| #102 | Task | OAuth2 | auth.md | Created |
| #103 | Task | Password Reset | auth.md | Skipped (dup) |

### Statistics
- **Created:** 45 items (7 Epics, 38 Tasks)
- **Skipped:** 12 items
- **Duplicates:** 3 merged

### Next Steps
Run `/agile:refinement` to prepare these items for sprint planning.
```

---

## Implementation Tasks

### Phase 1: Core Infrastructure

#### Task 1.1: Extend Configuration Schema
**Files:** `schemas/scrum-claude.schema.json`
**Changes:** Add `discover` section with all fields

```json
// Add after "specWriter" section
"discover": {
  "type": "object",
  // ... full schema as defined above
}
```

**Verification:** `npm run validate-schema` passes

---

#### Task 1.2: Create Command Definition
**Files:** `commands/discover.md`
**Content:** Command frontmatter and basic structure

**Verification:** Command appears in `/help` output

---

#### Task 1.3: Create Skill Definition
**Files:** `skills/discover/SKILL.md`
**Content:** Full skill definition with phases

**Verification:** Skill loads without errors

---

### Phase 2: Configuration Dialog

#### Task 2.1: Implement Config Check
**Files:** `skills/discover/SKILL.md`
**Logic:** Check if `discover` config exists in `.scrum-claude.json`

---

#### Task 2.2: Implement Natural Language Config Dialog
**Files:** `skills/discover/SKILL.md`
**Logic:**
- PO asks about doc locations
- Parse user response into config structure
- Offer to save configuration

---

#### Task 2.3: Implement Config Save
**Files:** `skills/discover/SKILL.md`
**Commands:**
```bash
# Read current config
cat .scrum-claude.json

# Merge discover section
# Write updated config
```

---

### Phase 3: File Discovery

#### Task 3.1: Implement Source Expansion
**Files:** `skills/discover/SKILL.md`
**Logic:**
- Expand folder sources with glob pattern
- Include individual file sources
- Apply ignore patterns

---

#### Task 3.2: Implement File List Building
**Files:** `skills/discover/SKILL.md`
**Commands:**
```bash
find {sources} -name "*.md" | grep -v {ignore_patterns}
```

---

### Phase 4: Content Analysis

#### Task 4.1: Implement File Reading
**Files:** `skills/discover/SKILL.md`
**Tool:** Read tool for file content

---

#### Task 4.2: Implement PO Analysis Logic
**Files:** `skills/discover/SKILL.md`, `agents/product-owner.md`
**Logic:**
- Identify headings (potential Epics/Tasks)
- Identify lists (potential Tasks)
- Identify TODOs/FIXMEs
- Build structured findings

---

### Phase 5: Interaction Modes

#### Task 5.1: Implement Interactive Mode
**Files:** `skills/discover/SKILL.md`
**Logic:**
- Present one file at a time
- Show analysis results
- Wait for user decision
- Process decision

---

#### Task 5.2: Implement Batch Mode
**Files:** `skills/discover/SKILL.md`
**Logic:**
- Scan all files first
- Build summary table
- Present options
- Handle drill-down

---

#### Task 5.3: Implement Auto Mode
**Files:** `skills/discover/SKILL.md`
**Logic:**
- Process all files without prompts
- Apply default decisions
- Only show final summary

---

### Phase 6: Issue Creation

#### Task 6.1: Implement Duplicate Check
**Files:** `skills/discover/SKILL.md`
**Commands:**
```bash
gh project item-list $PROJECT_NUM --owner "$OWNER" --format json \
  | jq -r '.items[].content.title'
```

---

#### Task 6.2: Implement Epic Creation
**Files:** `skills/discover/SKILL.md`
**Commands:**
```bash
gh issue create --title "..." --body "..." --label "discovered,epic"
gh project item-add ...
```

---

#### Task 6.3: Implement Task Creation
**Files:** `skills/discover/SKILL.md`
**Commands:**
```bash
gh issue create --title "..." --body "..." --label "discovered,task"
gh project item-add ...
```

---

#### Task 6.4: Implement Epic-Task Linking
**Files:** `skills/discover/SKILL.md`
**Logic:**
- Reference Epic number in Task body
- Add tasks to Epic's task list

---

### Phase 7: Output and Summary

#### Task 7.1: Implement Session Logging
**Files:** `skills/discover/SKILL.md`
**Logic:** Track all created/skipped items during session

---

#### Task 7.2: Implement Summary Generation
**Files:** `skills/discover/SKILL.md`
**Content:**
- Statistics (created, skipped, duplicates)
- Detailed table
- Next steps suggestion

---

### Phase 8: Integration

#### Task 8.1: Update Refinement to Handle Discovered Items
**Files:** `commands/refinement.md`
**Changes:** Filter for `discovered` label

---

#### Task 8.2: Update Status to Show Discovered Items
**Files:** `commands/status.md`
**Changes:** Count items with `discovered` label

---

### Phase 9: Documentation

#### Task 9.1: Add discover to plugin documentation
**Files:** `README.md` or main plugin docs
**Content:** Usage examples, configuration reference

---

## Dependencies

- GitHub CLI (`gh`) with authentication
- Access to read local files
- Access to GitHub Projects API
- Product Owner agent (`agents/product-owner.md`)

## GitHub CLI Commands Reference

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
```

---

## Success Criteria

1. **Configuration works** - Both explicit config and natural language inference
2. **All modes functional** - Interactive, batch, and auto modes work correctly
3. **Accurate detection** - PO identifies relevant items without false positives
4. **Clean output** - Issues created with proper formatting and labels
5. **Duplicate handling** - Best effort detection with user confirmation
6. **Integration** - Discovered items flow smoothly to refinement
7. **Error handling** - Graceful handling of edge cases

---

## Future Enhancements

1. **Memory of past discoveries** - Track what files have been processed
2. **Incremental discovery** - Only process new/changed files
3. **Custom parsers** - Support for different doc formats
4. **AI-enhanced detection** - Use embeddings for semantic similarity
5. **Bulk editing** - Edit multiple item titles before creation
6. **Undo capability** - Roll back a discovery session
