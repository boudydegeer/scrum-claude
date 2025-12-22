# Local Backend Design - YAML-based Project Management

## Overview

Design for a local file-based backend that simulates GitHub Projects functionality, providing a unified interface for both backends. This enables offline usage and projects without GitHub.

## Goals

- Simulate GitHub Projects functionality with local YAML files
- Unified interface - same operations work for both backends
- DRY principle - issues are source of truth, everything else references
- State machine for status transitions with validation
- Track Scrum ceremonies and process state

## Configuration

### Backend Selection

The `backend` field in config determines which backend to use:
- `github` - Uses GitHub Projects API
- `local` - Uses local YAML files

### Migration from `.scrum-claude.json`

Old config location: `.scrum-claude.json` (root)
New config location: `.scrum-claude/config.yaml`

Setup wizard will detect old config and offer migration.

### Config Structure (`.scrum-claude/config.yaml`)

```yaml
version: "2.0"
backend: local  # github | local

workflow:
  statuses:
    backlog:
      transitions: [todo]
    todo:
      transitions: [inProgress, backlog]
    inProgress:
      transitions: [inReview, blocked, todo]
    blocked:
      transitions: [inProgress, todo]
    inReview:
      transitions: [done, inProgress]
    done:
      transitions: []

local:
  path: .scrum-claude

github:
  project:
    number: 1
    owner: username
    ownerType: user
  fields:
    status: Status
    sprint: Sprint
    priority: Priority
    estimate: Estimate
  statuses:
    backlog: Backlog
    todo: Todo
    inProgress: In Progress
    inReview: In Review
    done: Done

sprint:
  durationDays: 14

schedule:
  dailyStandupTime: "09:00"
  refinementDay: friday
  sprintEndWarningDays: 2
```

### Workflow Transitions

The `workflow.statuses` section defines valid state transitions. This applies to BOTH backends:
- For local: Enforced when updating issue status
- For GitHub: Validated before calling GitHub API

This gives GitHub Projects transition validation it doesn't have natively.

## File Structure

```
.scrum-claude/
├── config.yaml             # Configuration
├── state.yaml              # Process state, ceremonies, events, velocity
├── board.yaml              # Cache - auto-generated (.gitignore)
├── issues/
│   ├── 001-login-feature.yaml
│   ├── 002-fix-auth-bug.yaml
│   └── ...
└── sprints/
    ├── 001-sprint.yaml
    └── ...
```

## Data Structures

### Issue (`issues/NNN-slug.yaml`)

Filename format: `{number:03d}-{slug}.yaml` (e.g., `001-login-feature.yaml`)
- Number is stable ID for references
- Slug is human-readable, can change

```yaml
number: 1
title: "Implementar login con OAuth"
status: inProgress
assignee: boudydegeer
labels:
  - feature
  - auth
estimate: 5
priority: high
sprint: 1                    # null, omitted, or "backlog" = in backlog
createdAt: 2025-12-20T10:00:00Z
updatedAt: 2025-12-22T15:30:00Z
description: |
  Como usuario quiero poder hacer login con Google
  para no tener que recordar otra contraseña.

  ## Criterios de aceptación
  - [ ] Botón de Google login
  - [ ] Redirect correcto
  - [ ] Guardar sesión
```

### Sprint (`sprints/NNN-sprint.yaml`)

```yaml
number: 1
name: "Sprint 1 - MVP Auth"
startDate: 2025-12-16
endDate: 2025-12-30
goal: "Implementar autenticación básica"
issues: [1, 3, 5]            # References by number only
```

Sprint status (active/completed) is derived from `state.currentSprint`.

### State (`state.yaml`)

Central state for process tracking:

```yaml
currentSprint: 1
sprintPhase: execution       # planning | execution | review | retrospective
lastEventId: 42

ceremonies:
  sprintPlanning:
    status: completed        # pending | in_progress | completed
    completedAt: 2025-12-16T10:00:00Z

  dailyStandup:
    lastRun: 2025-12-22T09:00:00Z

  sprintReview:
    status: pending

  sprintRetrospective:
    status: pending

  backlogRefinement:
    status: pending
    lastRun: 2025-12-20T14:00:00Z

  estimation:
    lastRun: 2025-12-18T11:00:00Z

  release:
    status: pending          # pending | preparing | ready | deployed
    version: "1.2.0"
    targetDate: 2025-12-30
    issues: [1, 2, 5]

events:
  - id: evt_42
    type: issue_moved
    issue: 5
    from: todo
    to: inProgress
    timestamp: 2025-12-22T15:30:00Z
    processed: false

velocity:
  - sprint: 1
    pointsCommitted: 21
    pointsCompleted: 8
    startDate: 2025-12-16
    endDate: 2025-12-30
```

### Board Cache (`board.yaml`)

Auto-generated, should be in `.gitignore`:

```yaml
lastUpdated: 2025-12-22T15:30:00Z
sprint: 1
columns:
  backlog: []
  todo: [1, 3]
  inProgress: [5]
  inReview: []
  done: [2]
backlog:                     # Issues without sprint
  - 7
  - 8
```

Regenerated when:
- Any issue is modified
- Board is queried and `lastUpdated` is stale

## Backlog Handling

An issue is in the backlog if ANY of these:
- `sprint: null`
- `sprint: backlog`
- `sprint` field is omitted

All three are treated equivalently.

## Unified Interface

Both backends implement the same operations:

| Operation | GitHub Backend | Local Backend |
|-----------|---------------|---------------|
| `getBoardState()` | GraphQL query | Read issues/*.yaml + state.yaml |
| `getIssue(n)` | GraphQL query | Read issues/NNN-*.yaml |
| `moveIssue(n, status)` | `gh project item-edit` | Update issue YAML + validate transition |
| `createIssue(data)` | `gh issue create` | Create new issue YAML |
| `updateIssue(n, data)` | `gh issue edit` | Update issue YAML |
| `getEvents()` | Poll & compare | Read state.yaml events |
| `markProcessed(ids)` | Update state file | Update state.yaml |
| `getVelocity()` | Read state file | Read state.yaml velocity |
| `recordVelocity(data)` | Write state file | Write state.yaml |

### Transition Validation

Before any status change:
1. Get current status from issue
2. Check `workflow.statuses[current].transitions`
3. If target status not in allowed transitions → error
4. Otherwise proceed with update

This applies to BOTH backends.

## Event Detection (Local)

When an issue is modified:
1. Compare old vs new state
2. Generate appropriate event:
   - `issue_created` - new file
   - `issue_moved` - status changed
   - `issue_updated` - other fields changed
   - `issue_closed` - file deleted or status = done
3. Append to state.yaml events
4. Regenerate board.yaml cache

## Ceremony Tracking

The LLM can check `state.ceremonies` to know:
- What ceremony should happen next
- What's overdue
- Current phase of the sprint

This enables proactive suggestions:
- "Daily standup hasn't been run today"
- "Sprint ends in 2 days, time to schedule review"
- "5 issues need estimation before next sprint"

## Setup Wizard Changes

The setup wizard will:
1. Ask: "GitHub Projects or Local files?"
2. If local:
   - Create `.scrum-claude/` directory
   - Create `config.yaml` with defaults
   - Create empty `state.yaml`
   - Create `issues/` and `sprints/` directories
3. If GitHub (existing flow):
   - Detect project from git remote
   - Configure field mappings
4. If `.scrum-claude.json` exists:
   - Offer to migrate to `.scrum-claude/config.yaml`

## Files to Modify

1. `commands/setup.md` - Add local backend option
2. `scripts/config.js` - Support new config location and YAML
3. `mcp-servers/github-project-watcher/` - Abstract backend interface
4. Create `mcp-servers/local-project-backend/` or integrate into existing

## Design Decisions

1. **YAML over JSON** - More human-readable/editable, consistent across all files
2. **One file per issue** - Better git diffs, easier manual editing
3. **References by number** - Stable IDs, slugs can change
4. **Cache file for board** - Performance for large projects
5. **Unified workflow transitions** - Both backends get validation
6. **Ceremonies in state** - LLM always knows process context
7. **No sync between backends** - YAGNI, choose one
8. **Everything in `.scrum-claude/`** - Clean, self-contained

## Future Considerations (Not in Scope)

- Sync between backends (if requested)
- Import from GitHub Projects to local
- Export from local to GitHub Projects
- Multi-user support for local backend
