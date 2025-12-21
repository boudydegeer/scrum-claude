# Sprint 2: Execution Engine - Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Enable autonomous sprint execution with human checkpoints. Claude can execute tasks independently while maintaining quality gates and requesting human approval at critical points.

**Sprint Items:**
1. `/agile:execute` command - Main execution loop
2. Skill: `execute-task/` - Individual task execution with TDD
3. Skill: `quality-gate/` - Pre-merge validation pipeline
4. Skill: `approval-request/` - Human approval workflow
5. Workflow: `execute-sprint-flow.md` - Sprint execution loop
6. Workflow: `quality-gate-flow.md` - Quality validation pipeline

**Duration:** ~10-12 hours of implementation time

---

## Architecture Overview

```
                    ┌─────────────────────────────────────┐
                    │        /agile:execute               │
                    │   (Main Execution Loop Command)     │
                    └──────────────┬──────────────────────┘
                                   │
                    ┌──────────────▼──────────────────────┐
                    │     execute-sprint-flow.md          │
                    │   (Orchestrates Sprint Execution)   │
                    └──────────────┬──────────────────────┘
                                   │
          ┌────────────────────────┼────────────────────────┐
          │                        │                        │
          ▼                        ▼                        ▼
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│  execute-task/  │     │  quality-gate/  │     │approval-request/│
│     SKILL       │────▶│     SKILL       │────▶│     SKILL       │
│  (TDD Execute)  │     │   (Validate)    │     │  (Human Check)  │
└─────────────────┘     └─────────────────┘     └─────────────────┘
          │                        │
          │                        ▼
          │             ┌─────────────────┐
          │             │quality-gate-flow│
          │             │   (Pipeline)    │
          │             └─────────────────┘
          │
          ▼
    ┌───────────┐
    │ tdd-flow  │  (existing)
    └───────────┘
```

---

## Component Descriptions

### 1. `/agile:execute` Command

**Purpose:** Entry point for autonomous sprint execution. Initiates the execution loop that processes sprint tasks continuously.

**Location:** `commands/execute.md`

**Behavior:**
- Reads current sprint from GitHub Projects
- Identifies tasks in "Todo" status
- Enters execution loop (execute-sprint-flow)
- Continues until all tasks done OR user stops
- Shows progress dashboard between tasks

**Key Features:**
- `--max-tasks N` - Limit tasks per session (default: unlimited)
- `--pause-between` - Pause for user confirmation between tasks
- `--skip-quality-gate` - Skip quality checks (dev mode only)

**Interaction with Other Components:**
- Triggers `execute-sprint-flow.md` workflow
- Uses MCP tools to read board state
- Respects human checkpoints defined in approval-request

---

### 2. Skill: `execute-task/`

**Purpose:** Execute a single sprint task following TDD methodology. Handles the full lifecycle of implementing one task.

**Location:** `skills/execute-task/SKILL.md`

**Behavior:**
1. Read task requirements from GitHub issue
2. Analyze task type (feature, bugfix, refactor, etc.)
3. Create/checkout feature branch
4. Apply TDD workflow (red-green-refactor)
5. Commit changes with conventional commits
6. Create PR (if not exists)
7. Update issue status to "In Review"

**TDD Integration:**
- Uses existing `tdd-workflow/` skill
- Enforces test-first development
- Minimum test coverage requirements
- No code without tests

**Error Handling:**
- If task is blocked: Document reason, skip to next
- If tests fail: Retry implementation up to 3 times
- If stuck: Request human intervention via approval-request

**Interaction with Other Components:**
- Invoked by `execute-sprint-flow`
- Calls `tdd-workflow/` for implementation
- Calls `quality-gate/` after completion
- May call `approval-request/` if stuck

---

### 3. Skill: `quality-gate/`

**Purpose:** Validate that work meets quality standards before merge. Acts as automated QA checkpoint.

**Location:** `skills/quality-gate/SKILL.md`

**Behavior:**
1. Run full test suite
2. Check code coverage thresholds
3. Run linter and type checker
4. Run security scan (if configured)
5. Verify PR requirements
6. Generate quality report

**Quality Checks Pipeline:**
```
Tests → Coverage → Lint → Types → Security → PR Checks
  │         │        │       │         │         │
  ▼         ▼        ▼       ▼         ▼         ▼
Pass/Fail Report with Details for Each Stage
```

**Configurable Thresholds (from .scrum-claude.json):**
```json
{
  "qualityGate": {
    "coverage": { "minimum": 80, "required": true },
    "lint": { "required": true, "autofix": true },
    "types": { "required": true },
    "security": { "required": false, "level": "high" },
    "tests": { "required": true }
  }
}
```

**Output:**
- PASS: All checks meet thresholds
- WARN: Some checks below threshold but non-blocking
- FAIL: Critical checks failed, blocks merge

**Interaction with Other Components:**
- Called by `execute-task/` after implementation
- Called by `quality-gate-flow` workflow
- May trigger `approval-request/` if FAIL with override option

---

### 4. Skill: `approval-request/`

**Purpose:** Request human approval at defined checkpoints. Ensures human-in-the-loop for critical decisions.

**Location:** `skills/approval-request/SKILL.md`

**Approval Types:**

| Type | When | Urgency | Timeout |
|------|------|---------|---------|
| `merge` | PR ready for merge | Normal | 24h |
| `override` | Quality gate failed, request override | High | 4h |
| `architecture` | Major architectural change | High | 48h |
| `security` | Security-sensitive change | Critical | 2h |
| `stuck` | Agent cannot proceed | Normal | 1h |
| `deploy` | Ready for production deploy | Critical | No timeout |

**Behavior:**
1. Identify approval type
2. Gather context (PR, issue, reason)
3. Present to user with clear options
4. Wait for response
5. Record decision in issue comment
6. Continue or abort based on decision

**Presentation Format:**
```
╔══════════════════════════════════════════════════════════╗
║  APPROVAL REQUESTED: [Type]                              ║
╠══════════════════════════════════════════════════════════╣
║  Task: #42 - Implement user authentication               ║
║  PR: #87                                                 ║
║  Reason: Quality gate passed. Ready for merge.           ║
║                                                          ║
║  Options:                                                ║
║    [A] Approve - Proceed with merge                      ║
║    [R] Reject - Cancel and provide feedback              ║
║    [D] Defer - Come back to this later                   ║
║    [I] Inspect - Show more details                       ║
╚══════════════════════════════════════════════════════════╝
```

**Interaction with Other Components:**
- Called by any skill needing human input
- Integrates with GitHub (comments, labels)
- Can pause execution until resolved

---

### 5. Workflow: `execute-sprint-flow.md`

**Purpose:** Orchestrate the full sprint execution loop. Main workflow that drives autonomous execution.

**Location:** `workflows/execute-sprint-flow.md`

**Execution Loop:**
```
┌─────────────────────────────────────────────────────────────┐
│                    EXECUTION LOOP                           │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│   ┌─────────┐      ┌─────────────┐      ┌───────────────┐  │
│   │  START  │─────▶│ Read Board  │─────▶│ Tasks in Todo?│  │
│   └─────────┘      └─────────────┘      └───────┬───────┘  │
│                                                  │          │
│                           ┌──────────────────────┤          │
│                           │                      │          │
│                           ▼ YES                  ▼ NO       │
│                    ┌─────────────┐        ┌───────────┐    │
│                    │Select Highest│        │ Sprint    │    │
│                    │Priority Task │        │ Complete! │    │
│                    └──────┬──────┘        └───────────┘    │
│                           │                                 │
│                           ▼                                 │
│                    ┌─────────────┐                          │
│                    │execute-task │                          │
│                    │   (SKILL)   │                          │
│                    └──────┬──────┘                          │
│                           │                                 │
│              ┌────────────┼────────────┐                    │
│              │            │            │                    │
│              ▼            ▼            ▼                    │
│         [Success]    [Blocked]     [Failed]                 │
│              │            │            │                    │
│              ▼            │            ▼                    │
│       ┌───────────┐       │     ┌───────────────┐          │
│       │quality-gate│       │     │approval-request│          │
│       └─────┬─────┘       │     │  type: stuck   │          │
│             │             │     └───────┬───────┘          │
│        ┌────┴────┐        │             │                   │
│        │         │        │             │                   │
│     [PASS]    [FAIL]      │             │                   │
│        │         │        │             │                   │
│        ▼         ▼        │             │                   │
│   ┌─────────┐ ┌──────────┐│             │                   │
│   │approval-│ │approval- ││             │                   │
│   │request  │ │request   ││             │                   │
│   │:merge   │ │:override ││             │                   │
│   └────┬────┘ └────┬─────┘│             │                   │
│        │           │      │             │                   │
│        └─────┬─────┘      │             │                   │
│              │            │             │                   │
│              ▼            ▼             ▼                   │
│        ┌────────────────────────────────┐                   │
│        │     Update Status & Continue   │◀─────────────────┤
│        └────────────────────────────────┘                   │
│                      │                                      │
│                      │ (Loop back to Read Board)            │
│                      ▼                                      │
└─────────────────────────────────────────────────────────────┘
```

**Human Checkpoints:**
1. After each task completion (if `--pause-between`)
2. Before any merge (approval-request:merge)
3. On quality gate failure (approval-request:override)
4. When agent is stuck (approval-request:stuck)
5. Session summary every N tasks

**Progress Tracking:**
- Updates GitHub Project items in real-time
- Shows dashboard between tasks
- Logs all actions in issue comments
- Generates session summary on exit

**Interaction with Other Components:**
- Invoked by `/agile:execute` command
- Uses all three skills (execute-task, quality-gate, approval-request)
- Reads/writes GitHub Projects via MCP tools

---

### 6. Workflow: `quality-gate-flow.md`

**Purpose:** Define the detailed quality validation pipeline. Specifies exact checks and thresholds.

**Location:** `workflows/quality-gate-flow.md`

**Pipeline Stages:**

```
STAGE 1: TESTS
├── Run test suite
├── Check for failures
├── Collect coverage metrics
└── Output: test-results.json

STAGE 2: COVERAGE
├── Parse coverage data
├── Compare to threshold
├── Check per-file coverage
└── Output: coverage-report.json

STAGE 3: STATIC ANALYSIS
├── Run ESLint/equivalent
├── Run TypeScript check
├── Check for unused exports
└── Output: lint-report.json

STAGE 4: SECURITY
├── Run dependency audit
├── Check for secrets
├── Scan for vulnerabilities
└── Output: security-report.json

STAGE 5: PR VALIDATION
├── Check PR description
├── Verify linked issue
├── Check commit messages
├── Verify branch naming
└── Output: pr-validation.json

FINAL: AGGREGATE
├── Combine all reports
├── Determine PASS/WARN/FAIL
├── Generate summary
└── Output: quality-gate-result.json
```

**Commands for Each Stage:**
```bash
# Tests
npm test -- --coverage --json > test-results.json

# Lint
npm run lint -- --format json > lint-report.json

# Types
npx tsc --noEmit 2>&1 | tee type-check.log

# Security
npm audit --json > security-report.json

# PR Validation
gh pr view $PR_NUMBER --json title,body,labels,commits
```

**Failure Handling:**
- FAIL on any required stage failure
- WARN on optional stage issues
- Detailed report for each failure
- Suggestions for fixing

**Interaction with Other Components:**
- Used by `quality-gate/` skill
- Reports to `approval-request/` on FAIL
- Updates PR with status checks

---

## Interaction Flow Examples

### Example 1: Happy Path Execution

```
User: "/agile:execute"

[execute-sprint-flow starts]

Claude: "Starting sprint execution. Found 5 tasks in Todo."
        "Selecting highest priority: #42 'Add user login'"

[execute-task/]
  │
  ├─ Create branch: feature/42-add-user-login
  ├─ Read requirements from issue #42
  ├─ [tdd-workflow/]
  │   ├─ Write test for login function (RED)
  │   ├─ Implement login function (GREEN)
  │   └─ Refactor for clarity (REFACTOR)
  ├─ Commit: "feat(auth): add user login"
  ├─ Create PR #87
  └─ Move issue #42 to "In Review"

[quality-gate/]
  │
  ├─ Tests: PASS (15/15)
  ├─ Coverage: PASS (85%)
  ├─ Lint: PASS (0 errors)
  ├─ Types: PASS
  └─ Security: PASS

  Result: PASS

[approval-request/ type:merge]

╔═══════════════════════════════════════════╗
║  APPROVAL REQUESTED: Merge                ║
╠═══════════════════════════════════════════╣
║  Task: #42 - Add user login               ║
║  PR: #87                                  ║
║  Quality Gate: PASSED                     ║
║  Coverage: 85%                            ║
║                                           ║
║  [A]pprove  [R]eject  [D]efer  [I]nspect ║
╚═══════════════════════════════════════════╝

User: "A"

Claude: "Merging PR #87..."
        "Task #42 complete! Moving to next task."

[Loop continues with next task...]
```

### Example 2: Quality Gate Failure

```
[After execute-task/ completes...]

[quality-gate/]
  │
  ├─ Tests: PASS
  ├─ Coverage: FAIL (68% < 80% required)
  ├─ Lint: WARN (2 warnings)
  └─ Types: PASS

  Result: FAIL

Claude: "Quality gate FAILED. Coverage is 68% (minimum: 80%)"

[approval-request/ type:override]

╔═══════════════════════════════════════════════════════╗
║  APPROVAL REQUESTED: Quality Override                 ║
╠═══════════════════════════════════════════════════════╣
║  Task: #42 - Add user login                           ║
║  Issue: Coverage below threshold (68% < 80%)          ║
║                                                       ║
║  Options:                                             ║
║    [O] Override - Accept lower coverage               ║
║    [F] Fix - Add more tests                           ║
║    [S] Skip - Move to next task, come back later      ║
║                                                       ║
╚═══════════════════════════════════════════════════════╝

User: "F"

Claude: "Returning to add more tests..."

[execute-task/ resumes with more tests]
```

### Example 3: Agent Gets Stuck

```
[During execute-task/...]

Claude: "Attempting to implement task #55..."
        "Error: Cannot find suitable approach for this requirement"
        "Tried: 3 different implementations, all failing tests"

[approval-request/ type:stuck]

╔═══════════════════════════════════════════════════════╗
║  APPROVAL REQUESTED: Agent Stuck                      ║
╠═══════════════════════════════════════════════════════╣
║  Task: #55 - Implement OAuth2 refresh token           ║
║                                                       ║
║  Problem: Unable to make tests pass after 3 attempts  ║
║  Last Error: RefreshToken validation failing          ║
║                                                       ║
║  Options:                                             ║
║    [H] Help - Provide guidance to continue            ║
║    [S] Skip - Move to another task                    ║
║    [B] Block - Mark task as blocked                   ║
║                                                       ║
╚═══════════════════════════════════════════════════════╝

User: "H"
User: "The refresh token needs to be validated against the JWK Set"

Claude: "Thank you! Retrying with JWK Set validation..."

[execute-task/ continues with new guidance]
```

---

## Configuration

Add to `.scrum-claude.json`:

```json
{
  "execution": {
    "maxTasksPerSession": 10,
    "pauseBetweenTasks": false,
    "autoMergeOnPass": false,
    "retryLimit": 3
  },
  "qualityGate": {
    "coverage": {
      "minimum": 80,
      "required": true
    },
    "lint": {
      "required": true,
      "autofix": true
    },
    "types": {
      "required": true
    },
    "security": {
      "required": false,
      "auditLevel": "high"
    },
    "tests": {
      "required": true
    }
  },
  "approvals": {
    "mergeRequired": true,
    "architectureRequired": true,
    "deployRequired": true,
    "timeouts": {
      "merge": "24h",
      "override": "4h",
      "stuck": "1h"
    }
  }
}
```

---

## Files to Create

| Component | File | Type |
|-----------|------|------|
| Execute Command | `commands/execute.md` | Command |
| Execute Task Skill | `skills/execute-task/SKILL.md` | Skill |
| Quality Gate Skill | `skills/quality-gate/SKILL.md` | Skill |
| Approval Request Skill | `skills/approval-request/SKILL.md` | Skill |
| Execute Sprint Flow | `workflows/execute-sprint-flow.md` | Workflow |
| Quality Gate Flow | `workflows/quality-gate-flow.md` | Workflow |
| Config Schema Update | `schemas/scrum-claude.schema.json` | Schema |

---

## Dependencies

### Required from Sprint 1:
- MCP Server `github-project-watcher` (for board state)
- `/agile:sync` command (to refresh board)
- `move-issue/` skill (to update task status)
- `comment-issue/` skill (to document actions)
- `tdd-workflow/` skill (for task implementation)

### External:
- Node.js >= 18
- npm >= 9
- GitHub CLI (gh) authenticated
- Jest/Vitest for testing
- ESLint for linting
- TypeScript for type checking

---

## Success Criteria

Sprint 2 is complete when:

1. **Autonomous Execution**: `/agile:execute` can process multiple tasks without human intervention
2. **TDD Enforcement**: All code created follows TDD with test coverage requirements
3. **Quality Gates**: Every task passes through quality validation before merge
4. **Human Checkpoints**: System pauses appropriately for human approval
5. **Error Recovery**: System handles failures gracefully with clear options
6. **Progress Visibility**: Real-time updates on GitHub Project board

---

## Next Sprint (Sprint 3: Multi-Agent Coordination)

After completing Sprint 2, the next sprint will build:
- Agent personas (Tech Lead, DevOps, Security, QA)
- Agent routing and handoff
- Parallel task execution
- Specialized agent skills
- Team coordination protocols
