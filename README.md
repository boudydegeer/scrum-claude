# Agile Team Plugin for Claude Code

Transform Claude Code into a complete Agile development team.

## Components

### Agents (6)
- **product-owner** - Feature prioritization and requirements
- **tech-lead** - Architectural decisions and technical guidance
- **code-reviewer** - Code quality and security review
- **qa-tester** - Test strategy and quality assurance
- **devops** - Deployment and infrastructure
- **security** - Security audits and compliance

### Commands (5)
- `/sprint-planning [number]` - Plan a sprint
- `/daily-standup` - Generate standup report
- `/code-review [branch]` - Review code changes
- `/retrospective [number]` - Sprint retrospective
- `/deploy [environment]` - Deploy with checks

### Skills (3)
- **TDD Workflow** - Red-green-refactor cycle
- **Git Flow Strategy** - Branching and commits
- **API Design Standards** - REST conventions

### Hooks (5)
- Pre-write file protection
- Bash command validation
- Auto-formatting
- Daily context loading
- Quality gates

## Installation

```bash
claude plugins install agile-team
```

## Usage

```bash
claude /sprint-planning 1
claude /daily-standup
claude /code-review feature/new-auth
```
