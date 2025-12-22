# Scrum-Claude

> Transform Claude Code into a complete Agile development team with Human-On-The-Loop supervision.

[![Version](https://img.shields.io/badge/version-2.0.0-blue.svg)]()
[![License](https://img.shields.io/badge/license-MIT-green.svg)]()

## Overview

Scrum-Claude is a Claude Code plugin that provides a complete Agile/Scrum framework where:
- **AI Agents** execute development work (coding, testing, reviewing, deploying)
- **You** supervise, approve critical decisions, and set direction
- **Flexible Backend** - choose GitHub Projects or local YAML files

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                      User Layer                          │
│                                                          │
│    ┌──────────────────┐    ┌──────────────────┐         │
│    │ You - Supervisor │───▶│   Claude Code    │         │
│    └──────────────────┘    └────────┬─────────┘         │
└─────────────────────────────────────┼───────────────────┘
                                      │
                                      ▼
┌─────────────────────────────────────────────────────────┐
│                       Commands                           │
│                                                          │
│  /agile:setup  /agile:sprint-planning  /agile:execute   │
│                    /agile:status                         │
└────────────────────────┬────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────┐
│                    AI Agent Team                         │
│                                                          │
│  ┌────────────┐ ┌────────────┐ ┌────────────┐           │
│  │   Scrum    │ │    Tech    │ │ Developer  │           │
│  │   Master   │ │    Lead    │ │            │           │
│  └────────────┘ └────────────┘ └────────────┘           │
│                  ┌────────────┐                          │
│                  │ QA Tester  │                          │
│                  └────────────┘                          │
└────────────────────────┬────────────────────────────────┘
                         │
          ┌──────────────┴──────────────┐
          ▼                             ▼
┌──────────────────────┐  ┌──────────────────────┐
│   GitHub Projects    │  │   Local YAML Files   │
└──────────────────────┘  └──────────────────────┘
```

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
# Run the interactive setup wizard
/agile:setup
```

The setup wizard will guide you through:

1. **Backend Selection** - Choose GitHub Projects or Local YAML files
2. **Project Configuration** - Connect to GitHub or set up local directories
3. **Workflow Customization** - Configure statuses, sprints, and quality gates
4. **Advanced Options** - Estimation scales, blockers, and more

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

## Backend Options

Scrum-Claude supports two storage backends:

| Feature | GitHub Projects | Local YAML |
|---------|----------------|------------|
| **Best For** | Teams, CI/CD integration | Solo devs, offline work |
| **Storage** | GitHub API | `.scrum-claude/` directory |
| **Requirements** | `gh` CLI authenticated | None |
| **Real-time Sync** | Yes (MCP server) | File-based |
| **Collaboration** | Native | Via Git |

### GitHub Projects (Recommended for teams)

Integrates directly with GitHub Projects for real-time synchronization:
- Auto-detects projects from your repository
- Syncs issues, statuses, and sprints
- Works with existing GitHub workflows

### Local YAML Files (Great for solo development)

Stores all data in `.scrum-claude/` as human-readable YAML:
- No external dependencies
- Works offline
- Full control over your data
- Easy to version control

See [Local Backend Guide](docs/LOCAL-BACKEND.md) for details.

## Commands

| Command | Description |
|---------|-------------|
| `/agile:setup` | Interactive setup wizard (backend, project, workflow) |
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

Scrum-Claude uses a `.scrum-claude/` directory for all configuration and state:

```
.scrum-claude/
├── config.yaml      # Project configuration
├── state.yaml       # Runtime state (current sprint, ceremonies)
├── issues/          # Local backend: issue files
└── sprints/         # Local backend: sprint files
```

Run `/agile:setup` to generate this structure interactively.

**Minimal configuration (v2.0):**

```yaml
# .scrum-claude/config.yaml
version: "2.0"
backend: github  # or "local"

github:
  project:
    number: 1
    owner: "@me"
```

**Key configurable aspects:**

- **Backend** - GitHub Projects or local YAML files
- **Sprint settings** - Duration, naming conventions, velocity tracking
- **Estimation scales** - Fibonacci, T-shirt sizes, or custom scales
- **Quality gates** - Coverage thresholds, required checks, security scans
- **Workflow statuses** - Custom statuses and valid transitions

For complete configuration options, see [docs/CONFIG.md](docs/CONFIG.md).

## Documentation

- [Architecture](docs/ARCHITECTURE.md) - System diagrams and data flows
- [Local Backend Guide](docs/LOCAL-BACKEND.md) - Using YAML files instead of GitHub
- [Configuration Reference](docs/CONFIG.md) - Complete configuration options
- [Framework Design](docs/FRAMEWORK.md) - Complete framework architecture
- [Workflows](workflows/README.md) - Detailed workflow documentation
- [Skills](skills/) - Available skills reference

## License

MIT License - See LICENSE file for details.

## Author

Boudy de Geer
