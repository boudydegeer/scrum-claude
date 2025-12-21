# Agile Team Plugin for Claude Code

Transform Claude Code into a complete Agile development team with automated workflows, GitHub Projects integration, and specialized agents.

## Features

### Agents (7)
- **scrum-master** - Facilitates ceremonies, assigns tasks, coordinates team
- **product-owner** - Feature prioritization and requirements
- **tech-lead** - Architectural decisions and technical guidance
- **code-reviewer** - Code quality and security review
- **qa-tester** - Test strategy and quality assurance
- **devops** - Deployment and infrastructure
- **security** - Security audits and compliance

### Commands (7)
- `/agile:setup` - Configure GitHub Projects integration
- `/agile:refinement` - Refine backlog items before sprint
- `/agile:sprint-planning [number]` - Plan a sprint (requires refined tasks)
- `/agile:daily-standup` - Generate daily status report
- `/agile:code-review [branch]` - Review code changes
- `/agile:retrospective [number]` - Sprint retrospective
- `/agile:deploy [environment]` - Deploy with checks

### Skills (5)
- **TDD Workflow** - Red-green-refactor cycle
- **Git Flow Strategy** - Branching and commits
- **API Design Standards** - REST conventions
- **move-issue** - Move issues between statuses (for agents)
- **comment-issue** - Comment on issues (for agents)

### Workflows (11)
Documented workflows guide Claude through every Scrum ceremony:
- Refinement, Sprint Planning, Work Flow, Daily Standup
- Sprint Review, Sprint Retrospective
- Code Review, Deploy, Security Audit
- Bug Triage, Feature Request

## Installation

```bash
# Add the marketplace
/plugin marketplace add boudydegeer/scrum-claude

# Install the plugin
/plugin install agile@scrum-claude
```

## Quick Start

```bash
# 1. Setup GitHub Projects integration
/agile:setup

# 2. Refine your backlog
/agile:refinement

# 3. Plan your sprint
/agile:sprint-planning 1

# 4. Start working
"Let's start working"

# 5. Daily status
/agile:daily-standup
```

## GitHub Projects Integration

The plugin integrates with GitHub Projects for full backlog management:

1. **Configuration** - Store project settings in `.scrum-claude.json`
2. **Board Reading** - Fetch items, statuses, and fields
3. **Status Updates** - Agents move issues automatically
4. **Comments** - Agents document progress on issues

### Automated Workflow

```
User: "Let's start working"
    ↓
Scrum Master: Reads board → Selects task → Assigns to agent
    ↓
Agent: Moves to "In Progress" → Implements → Moves to "In Review"
    ↓
QA Agent: Reviews → Pass? → Move to "Done"
                  → Fail? → Back to "In Progress" (with comments)
```

## Configuration

Create `.scrum-claude.json` in your project root (or use `/agile:setup`):

```json
{
  "version": "1.0",
  "github": {
    "project": {
      "number": 1,
      "owner": "@me",
      "ownerType": "user"
    },
    "fields": {
      "status": "Status",
      "sprint": "Sprint",
      "priority": "Priority",
      "estimate": "Estimate"
    },
    "statuses": {
      "backlog": "Backlog",
      "todo": "Todo",
      "inProgress": "In Progress",
      "inReview": "In Review",
      "done": "Done"
    }
  }
}
```

## Refinement Required

**Important:** Tasks must be refined before entering a sprint.

The refinement process:
1. Analyze task feasibility (with expert agents)
2. Define acceptance criteria
3. Estimate complexity (S/M/L/XL)
4. Document dependencies
5. Mark as "Refined"

## License

MIT
