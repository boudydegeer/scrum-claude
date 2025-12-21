---
allowed-tools: Read, Write, Bash(gh:*), Glob, Grep
description: Import existing documentation into GitHub Projects as issues for refinement
argument-hint: [--mode interactive|batch|auto] [--dry-run] [--sources paths]
---

# Discover Documentation

Import existing project documentation into GitHub Projects as issues.

## Overview

This command is led by the Product Owner agent who scans configured sources for documentation files, analyzes content to identify potential work items, and collaboratively determines with the user what becomes an Epic, Task, or is skipped.

## Prerequisites

Check that configuration exists:
!`cat .scrum-claude.json 2>/dev/null || echo "NO_CONFIG"`

If NO_CONFIG or no `discover` section, invoke the Configuration Dialog (see Skill documentation).

## Load Configuration

```bash
source "$CLAUDE_PLUGIN_ROOT/scripts/config.sh"
PROJECT_NUM=$(get_project_number)
OWNER=$(get_project_owner)
```

## Options

| Option | Description |
|--------|-------------|
| `--mode <mode>` | Override interaction mode: `interactive` (one-by-one), `batch` (summary first), `auto` (PO decides all) |
| `--dry-run` | Show what would be created without actually creating issues |
| `--sources <paths>` | Override source paths (comma-separated) |

## Process

### Step 1: Configuration Check
Check if `discover` configuration exists in `.scrum-claude.json`.

If not present, the Product Owner agent will:
1. Ask in natural language where your documentation is located
2. Infer configuration from your response
3. Offer to save the configuration for future use

### Step 2: File Discovery
1. Expand source paths (folders + individual files)
2. Apply glob pattern to folders (default: `**/*.md`)
3. Exclude files matching ignore patterns
4. Build list of files to process

### Step 3: Processing (Based on Mode)

**Interactive Mode (default)**
- Process one file at a time
- Show file content and PO analysis
- Wait for user decision per item
- Maximum user control

**Batch Mode**
- Scan all files first
- Present summary table
- User can: accept all, dive into specific files, or skip all
- Balance of speed and control

**Auto Mode**
- PO processes all files autonomously
- Creates items based on best judgment
- User sees only final summary
- Fastest, least control

### Step 4: Item Creation
For each approved item:
1. Check for duplicates in GitHub Project
2. Create issue via `gh issue create`
3. Apply labels (`discovered`, plus `epic` or `task`)
4. Add to GitHub Project

### Step 5: Summary
Display final summary:
- Items created (Epics and Tasks)
- Items skipped
- Duplicate handling results
- Suggested next step: `/agile:refinement`

## Invoke Discovery Skill

See: `/skills/discover/SKILL.md`

The skill handles:
- Configuration dialog for missing config
- Item detection (headings, lists, TODOs, user stories)
- Duplicate detection
- Issue creation with proper templates
- Epic-Task linking

## Configuration Reference

Add to `.scrum-claude.json`:

```json
{
  "discover": {
    "sources": ["docs/", "specs/", "requirements/", "ROADMAP.md", "TODO.md"],
    "pattern": "**/*.md",
    "ignore": ["**/archive/**", "**/_old/**"],
    "mode": "interactive",
    "labels": {
      "epic": "epic",
      "task": "task",
      "discovered": "discovered"
    }
  }
}
```

## Examples

```
# Start interactive discovery (default mode)
/agile:discover

# Use batch mode to see summary first
/agile:discover --mode batch

# Preview what would be created without creating issues
/agile:discover --dry-run

# Override source locations
/agile:discover --sources "docs/features/,BACKLOG.md"

# Full auto mode for quick import
/agile:discover --mode auto
```

## Example Session

```
User: /agile:discover

PO: "Hi! I'm the Product Owner and I'll help you import your existing
    documentation into the project board.

    I don't see a discover configuration yet. Where should I look for
    your project documentation?"

User: "We have feature specs in docs/specs and a roadmap at ROADMAP.md"

PO: "Perfect! I'll configure discovery to scan:
    - docs/specs/ (all .md files)
    - ROADMAP.md

    Want me to save this configuration for future use? (y/n)"

User: "y"

PO: "Configuration saved. Found 8 files to analyze.
    Let's start with the first one...

    Analyzing: docs/specs/authentication.md

    ## What I Found
    - Main Topic (potential Epic): 'User Authentication System'
    - Sections (potential Tasks): OAuth2, Session Management, Password Reset

    How would you like to proceed?
    [E] Create as Epic with sub-tasks
    [T] Create as individual Tasks only
    [P] Pick specific items
    [S] Skip this file"
```

## Integration

Discovered items flow into the refinement process:
- All created items get the `discovered` label
- `/agile:refinement` can filter for discovered items pending refinement
- `/agile:status` shows count of discovered items awaiting refinement

## Next Steps

After discovery, run:
```
/agile:refinement
```
to refine the imported items and prepare them for sprint planning.
