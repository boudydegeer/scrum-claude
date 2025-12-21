# scrum-claude Configuration Reference

Complete reference for configuring scrum-claude with your GitHub Projects.

## Quick Start

Minimal configuration to get started:

```yaml
version: "2.0"
github:
  project:
    number: 1
    owner: "@me"  # or your username/org
```

Save this as `.scrum-claude.yaml` in your repository root.

---

## Full Configuration Reference

```yaml
version: "2.0"

github:
  project:
    number: 1
    owner: "@me"
    ownerType: "user"
  fields:
    status: "Status"
    sprint: "Sprint"
    priority: "Priority"
    estimate: "Estimate"
    refined: "Refined"
  statuses:
    backlog: "Backlog"
    todo: "Todo"
    inProgress: "In Progress"
    inReview: "In Review"
    done: "Done"

sprint:
  durationDays: 14
  currentNumber: 1

estimation:
  scale: "fibonacci"
  varianceThreshold: 2
  values:
    "1": "< 1 hour"
    "2": "1-2 hours"
    "3": "Half day"
    "5": "1 day"
    "8": "2-3 days"
    "13": "1 week"
    "21": "Epic (break down)"

qualityGates:
  minCoverage: 80
  maxComplexity: 10
  requiredChecks:
    - tests
    - lint
    - types
    - security
  autoFix: true
  securityThreshold: "high"

execution:
  itemFetchLimit: 100
  maxRetries: 3
  testTimeoutSeconds: 300

blockers:
  autoEscalateAfterHours: 4
  checkIntervalMinutes: 30
  impactThresholdPoints: 5

approvals:
  timeouts:
    design: "24h"
    merge: "4h"
    security: "1h"
    deploy: "30m"

mcp:
  pollIntervalSeconds: 30
  eventRetentionCount: 100
  velocityHistorySize: 10

retrospective:
  boardId: ""
  docsPath: "docs/retrospectives"
  fields:
    sprint: "Sprint"
    date: "Date"
    sentiment: "Sentiment"
    velocity: "Velocity"
    storiesCompleted: "Stories Completed"
    actionItemsTotal: "Action Items"
    actionItemsCompleted: "Actions Done"
    mdLink: "Doc Link"

specWriter:
  enabled: true
  requireApproval: true
  analyzeCodebase: true
  output:
    updateIssue: true
    saveMd: false
    mdPath: "docs/specs"
  templatePath: ""
```

---

## Configuration Sections

### github

GitHub Projects integration settings. **Required**.

#### github.project

| Option | Type | Required | Default | Description |
|--------|------|----------|---------|-------------|
| `number` | integer | Yes | - | GitHub Project number (visible in the project URL: `github.com/.../projects/NUMBER`) |
| `owner` | string | Yes | - | Project owner. Use `@me` for personal projects, or a username/org name |
| `ownerType` | string | No | `"user"` | Type of owner: `"user"` or `"organization"` |

```yaml
github:
  project:
    number: 5
    owner: "my-company"
    ownerType: "organization"
```

#### github.fields

Maps logical field names to your actual GitHub Project field names.

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `status` | string | `"Status"` | The Status field for workflow states |
| `sprint` | string | `"Sprint"` | Sprint/Iteration field for sprint assignment |
| `priority` | string | `"Priority"` | Priority field (e.g., P0, P1, P2) |
| `estimate` | string | `"Estimate"` | Story points/estimate field |
| `refined` | string | `"Refined"` | Checkbox or label indicating item is refined |

```yaml
github:
  fields:
    status: "Estado"          # Spanish project
    sprint: "Iteration"       # Different naming
    priority: "Urgency"
    estimate: "Story Points"
    refined: "Ready"
```

#### github.statuses

Maps workflow stages to your actual status names in GitHub Projects.

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `backlog` | string | `"Backlog"` | Items not yet ready for work |
| `todo` | string | `"Todo"` | Items ready to be picked up |
| `inProgress` | string | `"In Progress"` | Items currently being worked on |
| `inReview` | string | `"In Review"` | Items awaiting code review |
| `done` | string | `"Done"` | Completed items |

```yaml
github:
  statuses:
    backlog: "Icebox"
    todo: "Ready"
    inProgress: "Doing"
    inReview: "PR Open"
    done: "Shipped"
```

---

### sprint

Sprint duration and tracking settings.

| Option | Type | Default | Range | Description |
|--------|------|---------|-------|-------------|
| `durationDays` | integer | `14` | 1-30 | Sprint length in days |
| `currentNumber` | integer | - | >= 1 | Current sprint number for tracking |

```yaml
sprint:
  durationDays: 7      # 1-week sprints
  currentNumber: 12    # Sprint 12
```

---

### estimation

Planning poker and story point estimation configuration.

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `scale` | string | `"fibonacci"` | Scale type: `"fibonacci"`, `"tshirt"`, or `"custom"` |
| `varianceThreshold` | integer | `2` | Point difference that triggers team discussion |
| `values` | object | See below | Maps point values to effort descriptions |

**Default values mapping:**

```yaml
estimation:
  scale: "fibonacci"
  varianceThreshold: 2
  values:
    "1": "< 1 hour"
    "2": "1-2 hours"
    "3": "Half day"
    "5": "1 day"
    "8": "2-3 days"
    "13": "1 week"
    "21": "Epic (break down)"
```

**T-shirt sizing example:**

```yaml
estimation:
  scale: "tshirt"
  values:
    "XS": "< 1 hour"
    "S": "Half day"
    "M": "1-2 days"
    "L": "3-5 days"
    "XL": "1+ week (split it)"
```

---

### qualityGates

Code quality thresholds and CI/CD requirements.

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `minCoverage` | integer | `80` | Minimum code coverage percentage (0-100) |
| `maxComplexity` | integer | `10` | Maximum cyclomatic complexity per function |
| `requiredChecks` | array | `["tests", "lint", "types", "security"]` | CI checks that must pass |
| `autoFix` | boolean | `true` | Auto-fix linting/formatting issues |
| `securityThreshold` | string | `"high"` | Min severity to block merge: `"low"`, `"medium"`, `"high"`, `"critical"` |

```yaml
qualityGates:
  minCoverage: 90
  maxComplexity: 8
  requiredChecks:
    - tests
    - lint
    - types
    - security
    - e2e
  autoFix: true
  securityThreshold: "medium"
```

---

### execution

Task processing and runtime settings.

| Option | Type | Default | Range | Description |
|--------|------|---------|-------|-------------|
| `itemFetchLimit` | integer | `100` | 1-500 | Max items fetched per GitHub API request |
| `maxRetries` | integer | `3` | 1-10 | Retry attempts for failed operations |
| `testTimeoutSeconds` | integer | `300` | >= 1 | Test suite timeout (5 min default) |

```yaml
execution:
  itemFetchLimit: 50      # Smaller batches
  maxRetries: 5           # More retries for flaky connections
  testTimeoutSeconds: 600 # 10 min for large test suites
```

---

### blockers

Blocker detection, tracking, and escalation.

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `autoEscalateAfterHours` | integer | `4` | Hours before auto-escalation |
| `checkIntervalMinutes` | integer | `30` | How often to check blocker status |
| `impactThresholdPoints` | integer | `5` | Story points above which blocked items are high priority |

```yaml
blockers:
  autoEscalateAfterHours: 2   # Escalate faster
  checkIntervalMinutes: 15    # Check more frequently
  impactThresholdPoints: 8    # Higher threshold for priority
```

---

### approvals

Workflow approval timeouts for different stages.

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `timeouts.design` | string | `"24h"` | Design review approval timeout |
| `timeouts.merge` | string | `"4h"` | PR/merge approval timeout |
| `timeouts.security` | string | `"1h"` | Security review approval timeout |
| `timeouts.deploy` | string | `"30m"` | Deployment approval timeout |

**Timeout format:** Use `h` for hours, `m` for minutes (e.g., `"2h"`, `"45m"`).

```yaml
approvals:
  timeouts:
    design: "48h"    # More time for design reviews
    merge: "2h"      # Faster merge approval
    security: "30m"  # Quick security sign-off
    deploy: "15m"    # Fast deploy approval
```

---

### mcp

MCP (Model Context Protocol) server settings for real-time integration.

| Option | Type | Default | Range | Description |
|--------|------|---------|-------|-------------|
| `pollIntervalSeconds` | integer | `30` | 10-300 | Polling interval for project updates |
| `eventRetentionCount` | integer | `100` | 10-1000 | Events kept in memory for history |
| `velocityHistorySize` | integer | `10` | 1-50 | Sprints used for velocity calculation |

```yaml
mcp:
  pollIntervalSeconds: 60    # Poll less frequently
  eventRetentionCount: 200   # Keep more history
  velocityHistorySize: 6     # Use last 6 sprints for velocity
```

---

### retrospective

Sprint retrospective documentation and GitHub board sync.

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `boardId` | string | `""` | GitHub Project board ID for retros (e.g., `PVT_xxxx`). Empty = MD files only |
| `docsPath` | string | `"docs/retrospectives"` | Path for retrospective markdown files |
| `fields.*` | object | See below | Field name mappings for retrospective board |

**Field mappings:**

| Field | Default | Description |
|-------|---------|-------------|
| `sprint` | `"Sprint"` | Sprint number field |
| `date` | `"Date"` | Retrospective date |
| `sentiment` | `"Sentiment"` | Team sentiment score |
| `velocity` | `"Velocity"` | Points completed |
| `storiesCompleted` | `"Stories Completed"` | Number of stories done |
| `actionItemsTotal` | `"Action Items"` | Total action items |
| `actionItemsCompleted` | `"Actions Done"` | Completed actions |
| `mdLink` | `"Doc Link"` | Link to MD file |

```yaml
retrospective:
  boardId: "PVT_kwDOA1234"
  docsPath: "docs/retros"
  fields:
    sprint: "Sprint #"
    sentiment: "Team Mood"
    velocity: "Points Done"
```

---

### specWriter

Spec Writer agent configuration for generating detailed specifications during refinement.

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `enabled` | boolean | `true` | Enable/disable Spec Writer during refinement |
| `requireApproval` | boolean | `true` | Require user approval before saving specs |
| `analyzeCodebase` | boolean | `true` | Analyze codebase for context when generating |
| `output.updateIssue` | boolean | `true` | Update the GitHub issue body with the spec |
| `output.saveMd` | boolean | `false` | Also save spec as markdown file |
| `output.mdPath` | string | `"docs/specs"` | Path for spec markdown files |
| `templatePath` | string | `""` | Custom template path (optional) |

```yaml
specWriter:
  enabled: true
  requireApproval: false     # Auto-save specs
  analyzeCodebase: true
  output:
    updateIssue: true
    saveMd: true             # Also save locally
    mdPath: "docs/specs"
  templatePath: ".scrum-claude/spec-template.md"
```

---

## Team Setup Examples

### Small Team (1-week sprints)

For small teams with fast iteration cycles:

```yaml
version: "2.0"

github:
  project:
    number: 1
    owner: "@me"
  statuses:
    backlog: "Backlog"
    todo: "Ready"
    inProgress: "Doing"
    inReview: "Review"
    done: "Done"

sprint:
  durationDays: 7
  currentNumber: 1

estimation:
  scale: "fibonacci"
  varianceThreshold: 3
  values:
    "1": "Quick task"
    "2": "Few hours"
    "3": "Half day"
    "5": "Full day"
    "8": "2+ days (consider splitting)"

qualityGates:
  minCoverage: 70
  maxComplexity: 15
  requiredChecks:
    - tests
    - lint
  autoFix: true

blockers:
  autoEscalateAfterHours: 2
  checkIntervalMinutes: 15

approvals:
  timeouts:
    design: "4h"
    merge: "1h"
    deploy: "15m"
```

### Standard Team (2-week sprints)

Default configuration for most teams:

```yaml
version: "2.0"

github:
  project:
    number: 5
    owner: "my-team"
    ownerType: "organization"

sprint:
  durationDays: 14
  currentNumber: 8

estimation:
  scale: "fibonacci"
  varianceThreshold: 2

qualityGates:
  minCoverage: 80
  maxComplexity: 10
  requiredChecks:
    - tests
    - lint
    - types
    - security
  autoFix: true
  securityThreshold: "high"

execution:
  itemFetchLimit: 100
  maxRetries: 3
  testTimeoutSeconds: 300

blockers:
  autoEscalateAfterHours: 4
  checkIntervalMinutes: 30
  impactThresholdPoints: 5

mcp:
  pollIntervalSeconds: 30
  velocityHistorySize: 10

retrospective:
  docsPath: "docs/retrospectives"

specWriter:
  enabled: true
  requireApproval: true
  analyzeCodebase: true
```

### Enterprise Team (Stricter quality gates)

For enterprise environments with strict compliance requirements:

```yaml
version: "2.0"

github:
  project:
    number: 12
    owner: "enterprise-org"
    ownerType: "organization"
  fields:
    status: "Workflow Status"
    sprint: "Iteration"
    priority: "Business Priority"
    estimate: "Story Points"
    refined: "Groomed"
  statuses:
    backlog: "Product Backlog"
    todo: "Sprint Ready"
    inProgress: "In Development"
    inReview: "Code Review"
    done: "Released"

sprint:
  durationDays: 14
  currentNumber: 42

estimation:
  scale: "fibonacci"
  varianceThreshold: 1
  values:
    "1": "< 2 hours"
    "2": "2-4 hours"
    "3": "4-8 hours"
    "5": "1-2 days"
    "8": "3-4 days"
    "13": "1 week"
    "21": "Must be broken down"

qualityGates:
  minCoverage: 90
  maxComplexity: 8
  requiredChecks:
    - unit-tests
    - integration-tests
    - e2e-tests
    - lint
    - types
    - security-scan
    - license-check
    - sonarqube
  autoFix: false
  securityThreshold: "medium"

execution:
  itemFetchLimit: 200
  maxRetries: 5
  testTimeoutSeconds: 600

blockers:
  autoEscalateAfterHours: 2
  checkIntervalMinutes: 15
  impactThresholdPoints: 3

approvals:
  timeouts:
    design: "48h"
    merge: "8h"
    security: "4h"
    deploy: "2h"

mcp:
  pollIntervalSeconds: 60
  eventRetentionCount: 500
  velocityHistorySize: 20

retrospective:
  boardId: "PVT_enterprise123"
  docsPath: "docs/sprint-retrospectives"

specWriter:
  enabled: true
  requireApproval: true
  analyzeCodebase: true
  output:
    updateIssue: true
    saveMd: true
    mdPath: "docs/specifications"
```

---

## Environment Variable Overrides

Environment variables can override configuration values. Use the `SCRUM_CLAUDE_` prefix:

| Environment Variable | Overrides | Example |
|---------------------|-----------|---------|
| `SCRUM_CLAUDE_PROJECT_NUMBER` | `github.project.number` | `5` |
| `SCRUM_CLAUDE_PROJECT_OWNER` | `github.project.owner` | `my-org` |
| `SCRUM_CLAUDE_SPRINT_DURATION` | `sprint.durationDays` | `7` |
| `SCRUM_CLAUDE_SPRINT_NUMBER` | `sprint.currentNumber` | `15` |
| `SCRUM_CLAUDE_MIN_COVERAGE` | `qualityGates.minCoverage` | `90` |
| `SCRUM_CLAUDE_MAX_COMPLEXITY` | `qualityGates.maxComplexity` | `8` |
| `SCRUM_CLAUDE_SECURITY_THRESHOLD` | `qualityGates.securityThreshold` | `medium` |
| `SCRUM_CLAUDE_TEST_TIMEOUT` | `execution.testTimeoutSeconds` | `600` |
| `SCRUM_CLAUDE_POLL_INTERVAL` | `mcp.pollIntervalSeconds` | `60` |
| `SCRUM_CLAUDE_ESCALATE_HOURS` | `blockers.autoEscalateAfterHours` | `2` |

**Example usage:**

```bash
# Override for CI/CD pipeline
export SCRUM_CLAUDE_MIN_COVERAGE=95
export SCRUM_CLAUDE_TEST_TIMEOUT=900

# Override for local development
export SCRUM_CLAUDE_SPRINT_NUMBER=12
export SCRUM_CLAUDE_POLL_INTERVAL=120
```

**Priority order:**
1. Environment variables (highest)
2. Local config file (`.scrum-claude.yaml`)
3. Default values (lowest)

---

## File Locations

scrum-claude looks for configuration in these locations (in order):

1. `.scrum-claude.yaml` (repository root)
2. `.scrum-claude.yml`
3. `.scrum-claude/config.yaml`
4. `scrum-claude.yaml`

The first file found is used. Environment variables always take precedence.

---

## Validation

Validate your configuration against the schema:

```bash
# Using ajv-cli
npx ajv validate -s schemas/scrum-claude.schema.json -d .scrum-claude.yaml

# Using the built-in validation
npx scrum-claude config validate
```

The schema file is located at `schemas/scrum-claude.schema.json`.
