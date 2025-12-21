# Scrum-Claude

> Transform Claude Code into a complete Agile development team with Human-On-The-Loop supervision.

[![Version](https://img.shields.io/badge/version-2.0.0-blue.svg)]()
[![License](https://img.shields.io/badge/license-MIT-green.svg)]()

## Overview

Scrum-Claude is a Claude Code plugin that provides a complete Agile/Scrum framework where:
- **AI Agents** execute development work (coding, testing, reviewing, deploying)
- **You** supervise, approve critical decisions, and set direction
- **GitHub Projects** serves as the single source of truth

### Philosophy: Human-On-The-Loop

```
┌─────────────────────────────────────────┐
│           YOU (Supervisor)              │
│  • View dashboards                      │
│  • Approve at checkpoints               │
│  • Override when needed                 │
└─────────────────────────────────────────┘
                    │
         ┌──────────┴──────────┐
         ▼                     ▼
   [Checkpoint]          [Checkpoint]
         │                     │
         ▼                     ▼
┌─────────────────────────────────────────┐
│           AI AGENTS (Executors)         │
│  Scrum Master │ Tech Lead │ Developer   │
│  QA │ Security │ DevOps │ Code Reviewer │
└─────────────────────────────────────────┘
```

## Quick Start

### Installation

```bash
# Add plugin to Claude Code
claude plugins add scrum-claude

# Or install from source
git clone https://github.com/boudydegeer/scrum-claude
cd scrum-claude
claude plugins link .
```

### Setup

```bash
# Configure GitHub Projects integration
/agile:setup
```

### Basic Usage

```bash
# Plan a sprint
/agile:sprint-planning

# Execute tasks autonomously
/agile:execute

# Check status anytime
/agile:status

# Run retrospective
/agile:retrospective
```

## Commands

| Command | Description |
|---------|-------------|
| `/agile:setup` | Configure GitHub Projects integration |
| `/agile:brainstorm` | Refine feature ideas into detailed designs |
| `/agile:refinement` | Prepare backlog items for sprint |
| `/agile:estimate` | Collaborative estimation session |
| `/agile:sprint-planning` | Plan the next sprint |
| `/agile:execute` | Execute sprint tasks autonomously |
| `/agile:status` | View sprint dashboard |
| `/agile:metrics` | View velocity and performance metrics |
| `/agile:blockers` | Manage and escalate blockers |
| `/agile:code-review` | Comprehensive code review |
| `/agile:daily-standup` | Generate daily status report |
| `/agile:release` | Execute release pipeline |
| `/agile:deploy` | Deploy with safety checks |
| `/agile:retrospective` | Sprint retrospective with insights |

## Agents

| Agent | Role |
|-------|------|
| **Scrum Master** | Orchestrates the team, facilitates ceremonies |
| **Product Owner** | Prioritizes backlog, defines requirements |
| **Tech Lead** | Architectural decisions, technical guidance |
| **Developer** | Implements features using TDD |
| **QA Tester** | Test strategy, quality assurance |
| **Security** | Security audits, vulnerability assessment |
| **DevOps** | Deployment, infrastructure, CI/CD |
| **Code Reviewer** | Code quality, best practices |

## Human-On-The-Loop Supervision

### Four Levels of Involvement

1. **Passive (90% of time)** - Agents work autonomously
2. **Notified** - Alerts when attention needed
3. **Required** - Checkpoints that pause for approval
4. **Override** - Direct intervention anytime

### Checkpoints

Agents pause and request your approval for:
- New feature designs
- Security-sensitive changes
- Production deployments
- Quality gate overrides
- Blockers requiring direction

### Dashboard

```bash
/agile:status

┌─────────────────────────────────────────┐
│  SPRINT 3 - Day 4/10                    │
├─────────────────────────────────────────┤
│  Progress: ████████░░░░ 53%             │
│  Velocity: 12 pts/sprint                │
│                                         │
│  🟢 Done: 4 │ 🔵 In Progress: 2         │
│  ⚪ Todo: 3 │ 🔴 Blocked: 1             │
└─────────────────────────────────────────┘
```

## MCP Server

The plugin includes an MCP server for real-time GitHub Projects synchronization:

```bash
# Install MCP server
cd mcp-servers/github-project-watcher
npm install && npm run build

# Configure in Claude settings
```

See `mcp-servers/github-project-watcher/README.md` for details.

## Configuration

Scrum-Claude is configured via a `.scrum-claude.json` file in your project root. Run `/agile:setup` to generate this file interactively.

**Minimal configuration (v2.0):**

```json
{
  "version": "2.0",
  "github": {
    "project": { "number": 1, "owner": "@me" }
  }
}
```

**Key configurable aspects:**

- **Sprint settings** - Duration, naming conventions, velocity tracking
- **Estimation scales** - Fibonacci, T-shirt sizes, or custom scales
- **Quality gates** - Coverage thresholds, required checks, security scans
- **MCP polling intervals** - GitHub sync frequency and real-time updates

For complete configuration options, see [docs/CONFIG.md](docs/CONFIG.md).

## Documentation

- [Framework Architecture](docs/FRAMEWORK.md) - Complete architecture guide
- [Workflows](workflows/README.md) - Detailed workflow documentation
- [Skills](skills/) - Available skills reference

## License

MIT License - See LICENSE file for details.

## Author

Boudy de Geer
