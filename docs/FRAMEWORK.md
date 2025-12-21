# Scrum-Claude Framework

## Vision

A complete Agile/Scrum development framework where:
- **AI Agents** execute technical work (development, testing, review, deploy)
- **Human** supervises, approves critical decisions, and provides direction
- **GitHub Projects** is the source of truth
- **MCP Server** maintains real-time synchronization

Philosophy: "Human-On-The-Loop" - Agents do the work, humans make the important decisions.

---

## Human-On-The-Loop Architecture

### Levels of Human Involvement

```
LEVEL 1: Passive (90% of the time)
- Agents work autonomously
- Human reviews /agile:status occasionally

LEVEL 2: Notified (alerts)
- System sends alert
- Human decides: ignore or act

LEVEL 3: Required (checkpoints)
- System STOPS
- Human MUST decide to continue

LEVEL 4: Override (intervention)
- Human takes manual control
- Changes priorities, reassigns, cancels
```

### Architecture Diagram

```
+-------------------------------------------------------------------+
|                         HUMAN (Supervisor)                         |
|  - Status dashboard (/agile:status)                               |
|  - Critical decision alerts                                        |
|  - Approval checkpoints                                            |
|  - Manual override at any time                                     |
+-------------------------------------------------------------------+
                              |
              +---------------+---------------+
              v               v               v
         CHECKPOINT      CHECKPOINT      CHECKPOINT
         "Approve        "Merge          "Deploy to
          design?"        PR?"            prod?"
              |               |               |
              v               v               v
+-------------------------------------------------------------------+
|                      AGENTS (Executors)                            |
|  Scrum Master | Tech Lead | Developer | QA | Security | DevOps    |
|  Code Reviewer | Product Owner                                     |
+-------------------------------------------------------------------+
                              |
                              v
+-------------------------------------------------------------------+
|                    AUTOMATIONS                                     |
|  - Quality gates pre-merge                                         |
|  - Automated tests                                                 |
|  - Velocity metrics                                                |
|  - Daily sync on session start                                     |
+-------------------------------------------------------------------+
                              |
                              v
+-------------------------------------------------------------------+
|              MCP SERVER: github-project-watcher                    |
|  - Polling GitHub Projects API                                     |
|  - Detects status changes                                          |
|  - Notifies Claude of events                                       |
|  - Maintains state between sessions                                |
+-------------------------------------------------------------------+
                              |
                              v
+-------------------------------------------------------------------+
|                    GITHUB PROJECTS                                 |
|                   (Source of Truth)                                |
+-------------------------------------------------------------------+
```

---

## Framework Components

### EXISTING (v1.1.1)

**Agents (7):**
- `product-owner.md` - Prioritization, requirements, user stories
- `tech-lead.md` - Architecture, technical decisions
- `code-reviewer.md` - Code review with checklist
- `qa-tester.md` - Testing strategy
- `devops.md` - Deployment, infrastructure
- `security.md` - Security audit
- `scrum-master.md` - Team orchestration

**Commands (8):**
- `/agile:setup` - Initial GitHub Projects configuration
- `/agile:brainstorm` - Feature ideation
- `/agile:refinement` - Refine backlog items
- `/agile:sprint-planning` - Plan sprint
- `/agile:daily-standup` - Daily report
- `/agile:code-review` - Code review
- `/agile:deploy` - Deployment pipeline
- `/agile:retrospective` - Sprint retrospective

**Skills (7):**
- `brainstorm/` - Collaborative ideation
- `write-plan/` - Generate granular tasks
- `tdd-workflow/` - Red-Green-Refactor
- `git-flow/` - Branching strategy
- `api-design/` - REST standards
- `move-issue/` - Move issues in GitHub
- `comment-issue/` - Comment on issues

**Workflows (11):**
- `refinement-flow.md`
- `sprint-planning-flow.md`
- `work-flow.md`
- `daily-standup-flow.md`
- `sprint-review-flow.md`
- `sprint-retro-flow.md`
- `code-review-flow.md`
- `deploy-flow.md`
- `security-audit-flow.md`
- `bug-triage-flow.md`
- `feature-request-flow.md`

---

### NEW (To be implemented)

#### MCP Server: github-project-watcher

**Purpose:** Maintain real-time synchronization with GitHub Projects

**Location:** `mcp-servers/github-project-watcher/`

**Structure:**
```
mcp-servers/github-project-watcher/
├── package.json
├── tsconfig.json
├── src/
│   ├── index.ts           # MCP server entry point
│   ├── poller.ts          # GitHub API polling
│   ├── state.ts           # Local persistent state
│   ├── events.ts          # Event types
│   └── tools.ts           # Tools exposed to Claude
└── README.md
```

**Exposed Tools:**
```typescript
tools: [
  {
    name: "get_board_state",
    description: "Get current state of all issues in GitHub Project"
  },
  {
    name: "get_pending_events",
    description: "Get events since last check (moved, created, updated)"
  },
  {
    name: "mark_events_processed",
    description: "Mark events as handled to avoid reprocessing"
  },
  {
    name: "subscribe_to_issue",
    description: "Watch specific issue for changes"
  },
  {
    name: "get_velocity_data",
    description: "Get historical velocity metrics"
  }
]
```

**Claude Configuration:**
```json
// .claude/settings.json
{
  "mcpServers": {
    "github-project-watcher": {
      "command": "node",
      "args": ["./mcp-servers/github-project-watcher/dist/index.js"],
      "env": {
        "GITHUB_TOKEN": "${GITHUB_TOKEN}",
        "PROJECT_NUMBER": "1",
        "POLL_INTERVAL_SECONDS": "30"
      }
    }
  }
}
```

---

#### New Commands

**1. /agile:execute**
```yaml
---
description: Execute sprint tasks autonomously with human checkpoints
---
```
Executes sprint tasks autonomously. Scrum Master assigns, Developer implements with TDD, QA validates, Code Reviewer reviews. Stops at checkpoints for human approval.

**2. /agile:status**
```yaml
---
description: Show dashboard of current sprint status
---
```
Visual sprint dashboard: progress, velocity, blockers, tasks by status.

**3. /agile:sync**
```yaml
---
description: Sync local state with GitHub Projects
---
```
Forces synchronization with GitHub. Useful if MCP server is out of sync.

**4. /agile:metrics**
```yaml
---
description: Show velocity, burndown, and team health metrics
---
```
Historical metrics: velocity per sprint, burndown chart, estimation accuracy.

**5. /agile:blockers**
```yaml
---
description: List and manage current blockers
---
```
View active blockers, escalate, or mark as resolved.

**6. /agile:release**
```yaml
---
description: Execute release pipeline with approvals
---
```
Complete pipeline: tests -> build -> staging -> smoke tests -> APPROVAL -> prod -> release notes -> tag.

**7. /agile:estimate**
```yaml
---
description: Collaborative estimation session (planning poker style)
---
```
Estimation session where agents (Tech Lead, QA, DevOps) give estimates and reach consensus.

---

#### New Skills

**1. execute-task/**
- Execute an individual task with full TDD
- Input: issue number
- Output: implemented code, passing tests, PR created

**2. run-tests/**
- Execute test suite
- Report results and coverage
- Fail if coverage < threshold

**3. quality-gate/**
- Pre-merge validation
- Tests + Linting + Security scan + Coverage
- Block if criteria not met

**4. velocity/**
- Calculate historical velocity
- Predict capacity for next sprint
- Track estimation accuracy

**5. release-notes/**
- Generate changelog from commits
- Conventional commits format
- Create GitHub release

**6. blocker-escalate/**
- Detect task blocked > N hours
- Notify and escalate
- Suggest actions

**7. approval-request/**
- Request human approval
- Format decision context
- Log response

**8. estimate/**
- Facilitate collaborative estimation
- Consult multiple agents
- Reach consensus or escalate differences

---

#### New Workflows

**1. execute-sprint-flow.md**
Main execution loop:
```
WHILE sprint not finished:
  1. Get next task by priority
  2. Assign to appropriate agent
  3. Execute with TDD
  4. Automatic code review
  5. Quality gate check
  6. If passes: merge, next task
  7. If fails: escalate or blocker
  8. Check: checkpoint required?
```

**2. quality-gate-flow.md**
Validation pipeline:
```
1. Run unit tests
2. Check coverage >= 80%
3. Run linter
4. Run security scan
5. If all pass: approve merge
6. If any fail: block and report
```

**3. release-pipeline-flow.md**
```
1. Validate main branch is clean
2. Run full test suite
3. Build artifacts
4. Deploy to staging
5. Run smoke tests
6. CHECKPOINT: Deploy to prod?
7. Deploy to production
8. Run prod smoke tests
9. Generate release notes
10. Create tag and GitHub release
```

**4. metrics-collection-flow.md**
```
1. Read completed issues from sprint
2. Calculate completed vs committed points
3. Update historical velocity
4. Calculate burndown
5. Save to .scrum-claude-metrics.json
```

**5. human-approval-flow.md**
```
1. Present decision context
2. List options with trade-offs
3. Wait for human response
4. Log decision with timestamp
5. Execute chosen action
```

---

#### New Hooks

**session-start/**
```bash
# daily-sync.sh
# Executes when Claude Code starts
echo "Syncing with GitHub Projects..."
# Invoke MCP to get pending events
# Show sprint status summary
# Alert on blockers

# blocker-check.sh
# Check if there are active blockers > 24h
# Alert human if any exist
```

**pre-merge/**
```bash
# quality-gate.sh
# Before allowing merge:
npm test
npm run lint
npm run security-scan
# If anything fails, block merge
```

**post-merge/**
```bash
# update-metrics.sh
# After successful merge:
# Update completed points
# Recalculate velocity
# Move issue to Done if applicable
```

---

## Complete Sprint Cycle

```
SPRINT START
----------------
Human: /agile:sprint-planning
  -> MCP gets refined backlog
  -> Agents calculate capacity (velocity)
  -> Propose sprint scope
  -> CHECKPOINT: Human approves sprint goal

EXECUTION (Daily Loop)
----------------
On session start:
  -> Hook shows sprint status
  -> MCP reports changes since last session
  -> Blocker alerts if any

Human: /agile:execute
  -> Scrum Master gets next task
  -> Assigns to Developer
  -> Developer implements (TDD)
  -> QA validates tests
  -> Code Reviewer reviews
  -> Quality gate validates
  -> If passes: auto-merge
  -> If fails: escalate to human
  -> LOOP until end of day or sprint

CHECKPOINTS (When required)
----------------
  -> New feature design
  -> PR with auth/security changes
  -> Blocker unresolved in 24h
  -> Estimation exceeded 2x

SPRINT END
----------------
Human: /agile:release (if there is a release)
  -> Complete pipeline
  -> CHECKPOINT: approve deploy to prod
  -> Release notes generated

Automatic: /agile:retrospective
  -> Metrics calculated
  -> Velocity updated
  -> Action items proposed
  -> Human prioritizes improvements
```

---

## Implementation Roadmap

### Sprint 1: Foundation (MCP + Core Commands)
- [ ] MCP Server: github-project-watcher
- [ ] /agile:status command
- [ ] /agile:sync command
- [ ] Hook: session-start/daily-sync.sh
- [ ] Skill: velocity/

### Sprint 2: Execution Engine
- [ ] /agile:execute command
- [ ] Skill: execute-task/
- [ ] Skill: quality-gate/
- [ ] Skill: approval-request/
- [ ] Workflow: execute-sprint-flow.md
- [ ] Workflow: quality-gate-flow.md

### Sprint 3: Metrics & Visibility
- [ ] /agile:metrics command
- [ ] /agile:blockers command
- [ ] Skill: blocker-escalate/
- [ ] Workflow: metrics-collection-flow.md
- [ ] Hook: post-merge/update-metrics.sh

### Sprint 4: Release Pipeline
- [ ] /agile:release command
- [ ] /agile:estimate command
- [ ] Skill: release-notes/
- [ ] Skill: run-tests/
- [ ] Skill: estimate/
- [ ] Workflow: release-pipeline-flow.md

### Sprint 5: Polish & Integration
- [ ] Workflow: human-approval-flow.md
- [ ] Hook: pre-merge/quality-gate.sh
- [ ] User documentation
- [ ] End-to-end testing
- [ ] Release v2.0

---

## Configuration

### File .scrum-claude.json (existing + new fields)
```json
{
  "version": "2.0",
  "github": {
    "project": {
      "number": 1,
      "owner": "@me",
      "ownerType": "user"
    },
    "fields": {},
    "statuses": {}
  },
  "sprint": {
    "durationDays": 14,
    "currentNumber": 3
  },
  "velocity": {
    "history": [8, 12, 11],
    "average": 10.3
  },
  "qualityGates": {
    "minCoverage": 80,
    "requiredChecks": ["tests", "lint", "security"]
  },
  "checkpoints": {
    "designApproval": true,
    "securityChanges": true,
    "productionDeploy": true,
    "blockerEscalation": "24h"
  },
  "mcp": {
    "pollIntervalSeconds": 30,
    "eventRetentionDays": 7
  }
}
```
