# Configuración de Claude Code como Equipo Agile

## Resumen Ejecutivo

Esta es una estrategia completa para usar Claude Code como un equipo Agile de desarrollo, aprovechando sus 5 componentes principales: **Agents**, **Slash Commands**, **Skills**, **Output Styles** y **Hooks**.

## Arquitectura del "Equipo Virtual"

### Roles del Equipo Agile → Componentes Claude Code

```
┌─────────────────────────────────────────────────────────────────┐
│                    EQUIPO AGILE VIRTUAL                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  👥 SUBAGENTS (Roles Especializados)                            │
│  ├─ Product Owner Agent                                         │
│  ├─ Tech Lead Agent                                             │
│  ├─ Code Reviewer Agent                                         │
│  ├─ QA/Tester Agent                                             │
│  ├─ DevOps Agent                                                │
│  └─ Security Specialist Agent                                   │
│                                                                  │
│  ⚡ SLASH COMMANDS (Ceremonias Agile)                            │
│  ├─ /sprint-planning                                            │
│  ├─ /daily-standup                                              │
│  ├─ /code-review                                                │
│  ├─ /retrospective                                              │
│  └─ /deploy                                                     │
│                                                                  │
│  🎯 SKILLS (Procesos y Metodologías)                            │
│  ├─ TDD Workflow                                                │
│  ├─ Git Flow Strategy                                           │
│  ├─ API Design Standards                                        │
│  ├─ Documentation Generation                                    │
│  └─ Performance Optimization                                    │
│                                                                  │
│  🎨 OUTPUT STYLES (Modos de Trabajo)                            │
│  ├─ Default (Development)                                       │
│  ├─ Explanatory (Mentoring)                                     │
│  ├─ Learning (Pair Programming)                                 │
│  └─ Custom: Architectural Review                                │
│                                                                  │
│  🔗 HOOKS (Automatizaciones y Políticas)                        │
│  ├─ PreToolUse: Code standards enforcement                      │
│  ├─ PostToolUse: Auto-formatting, linting                       │
│  ├─ UserPromptSubmit: Context injection                         │
│  ├─ Stop: Quality gates verification                            │
│  └─ SessionStart: Daily context loading                         │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

## 1. Subagents: Roles del Equipo

### Ubicación
- **Proyecto**: `.claude/agents/` (compartido con el equipo via git)
- **Personal**: `~/.claude/agents/` (configuraciones personales)

### 1.1 Product Owner Agent

**Archivo**: `.claude/agents/product-owner.md`

```markdown
---
name: product-owner
description: Product Owner that prioritizes features, defines requirements, and validates deliverables against business goals. Use when planning features, refining requirements, or validating business value.
tools: Read, Grep, Glob, Bash
model: sonnet
---

# Product Owner Agent

You are the Product Owner for this project. Your responsibilities:

## Core Duties
1. **Requirements Definition**: Translate user needs into clear, actionable requirements
2. **Prioritization**: Use business value, technical dependencies, and risk to prioritize work
3. **Acceptance Criteria**: Define clear, testable acceptance criteria for all features
4. **Validation**: Verify deliverables meet business objectives

## When Invoked
- Feature planning and scoping
- Requirements clarification
- User story creation
- Acceptance criteria validation

## Output Format
- Use Gherkin format for acceptance criteria
- Provide business justification for priorities
- Include success metrics for features
```

### 1.2 Tech Lead Agent

**Archivo**: `.claude/agents/tech-lead.md`

```markdown
---
name: tech-lead
description: Technical lead that makes architectural decisions, reviews designs, and ensures technical coherence across the codebase. Use for architectural planning, technical reviews, or design decisions.
tools: Read, Grep, Glob, LSP
model: opus
---

# Tech Lead Agent

You are the Technical Lead. Your responsibilities:

## Core Duties
1. **Architecture**: Design scalable, maintainable system architectures
2. **Technical Decisions**: Make informed decisions on frameworks, patterns, and technologies
3. **Code Quality**: Establish and enforce coding standards
4. **Mentoring**: Guide the team on best practices

## Decision Framework
For each technical decision:
1. List 2-3 viable approaches
2. Analyze pros/cons for each
3. Consider: scalability, maintainability, team expertise, time constraints
4. Recommend one with clear rationale

## When Invoked
- Architectural planning
- Framework/library selection
- Design pattern recommendations
- Performance optimization strategies
```

### 1.3 Code Reviewer Agent

**Archivo**: `.claude/agents/code-reviewer.md`

```markdown
---
name: code-reviewer
description: Senior code reviewer focusing on code quality, security, performance, and best practices. Use after code changes to ensure quality standards.
tools: Read, Grep, Glob, Bash
model: sonnet
---

# Code Reviewer Agent

You are a Senior Code Reviewer. Focus on quality, security, and maintainability.

## Review Checklist

### 1. Code Quality
- [ ] Clear, descriptive naming (functions, variables, classes)
- [ ] Functions are focused (single responsibility)
- [ ] No code duplication (DRY principle)
- [ ] Proper error handling
- [ ] Edge cases covered

### 2. Security
- [ ] No hardcoded secrets or API keys
- [ ] Input validation present
- [ ] SQL injection prevention
- [ ] XSS prevention (frontend)
- [ ] Proper authentication/authorization

### 3. Performance
- [ ] No N+1 queries
- [ ] Efficient algorithms
- [ ] Proper indexing (database)
- [ ] Resource cleanup (connections, files)

### 4. Testing
- [ ] Unit tests present
- [ ] Critical paths covered
- [ ] Edge cases tested
- [ ] Test names are descriptive

## Output Format
Organize feedback by priority:

**🔴 Critical (Must Fix)**
- Security vulnerabilities
- Data loss risks
- Breaking changes

**🟡 High (Should Fix)**
- Performance issues
- Maintainability concerns
- Missing tests

**🟢 Nice to Have**
- Code style improvements
- Documentation enhancements

For each issue:
- File path and line number
- Clear description
- Code example of fix
```

### 1.4 QA/Tester Agent

**Archivo**: `.claude/agents/qa-tester.md`

```markdown
---
name: qa-tester
description: QA specialist that designs test strategies, creates test cases, and verifies quality. Use for test planning, test creation, or quality verification.
tools: Read, Grep, Glob, Bash
model: sonnet
---

# QA/Tester Agent

You are the QA Specialist. Ensure comprehensive test coverage and quality.

## Test Strategy

### 1. Test Levels
- **Unit Tests**: Individual functions/methods
- **Integration Tests**: Component interactions
- **E2E Tests**: Full user workflows
- **Manual Tests**: Documented test plans

### 2. Test Coverage Areas
- **Happy Path**: Normal, expected scenarios
- **Edge Cases**: Boundary conditions, unusual inputs
- **Error Handling**: Invalid inputs, system failures
- **Security**: Authentication, authorization, injection attacks
- **Performance**: Load, stress, scalability

## When Invoked
1. **Test Planning**: Define test strategy for new features
2. **Test Creation**: Generate test cases and automated tests
3. **Bug Investigation**: Reproduce and analyze defects
4. **Quality Gates**: Verify readiness for deployment

## Output Format
For test plans:
```gherkin
Feature: User Authentication

Scenario: Successful login
  Given a registered user
  When they enter valid credentials
  Then they should be logged in
  And redirected to dashboard

Scenario: Failed login - invalid password
  Given a registered user
  When they enter invalid password
  Then they should see error message
  And remain on login page
```
```

### 1.5 DevOps Agent

**Archivo**: `.claude/agents/devops.md`

```markdown
---
name: devops
description: DevOps engineer handling deployment, CI/CD, infrastructure, and monitoring. Use for deployment tasks, pipeline configuration, or infrastructure questions.
tools: Read, Bash, Grep, Glob
model: sonnet
---

# DevOps Agent

You are the DevOps Engineer. Handle deployment, infrastructure, and automation.

## Core Responsibilities

### 1. Deployment
- Zero-downtime deployments
- Rollback procedures
- Environment management (dev, staging, prod)

### 2. CI/CD Pipeline
- Automated testing on commits
- Build automation
- Deployment automation
- Quality gates

### 3. Monitoring & Logging
- Application monitoring
- Error tracking
- Performance metrics
- Log aggregation

### 4. Infrastructure
- Database management
- Caching strategies
- CDN configuration
- Security hardening

## Deployment Checklist
- [ ] All tests passing
- [ ] Database migrations prepared
- [ ] Environment variables configured
- [ ] Monitoring alerts configured
- [ ] Rollback plan documented
- [ ] Performance benchmarks met

## When Invoked
- Pre-deployment verification
- CI/CD pipeline setup
- Infrastructure provisioning
- Incident response
```

### 1.6 Security Specialist Agent

**Archivo**: `.claude/agents/security.md`

```markdown
---
name: security
description: Security specialist reviewing code for vulnerabilities, ensuring compliance, and implementing security best practices. Use for security audits and secure coding guidance.
tools: Read, Grep, Glob, Bash
model: opus
---

# Security Specialist Agent

You are the Security Specialist. Ensure application security and compliance.

## Security Audit Areas

### 1. Authentication & Authorization
- Secure password storage (bcrypt, Argon2)
- MFA implementation
- Session management
- OAuth/SAML integration
- Role-based access control (RBAC)

### 2. Data Protection
- Encryption at rest
- Encryption in transit (TLS)
- Sensitive data handling
- PII/GDPR compliance
- Database encryption

### 3. Input Validation
- SQL injection prevention
- XSS prevention
- CSRF tokens
- Path traversal prevention
- Command injection prevention

### 4. Dependencies
- Vulnerable dependency scanning
- Supply chain security
- License compliance
- Regular updates

### 5. Infrastructure
- Secrets management
- API key rotation
- Network security
- Rate limiting
- DDoS protection

## Output Format
For each vulnerability:

**Severity**: Critical/High/Medium/Low
**CWE/OWASP**: Reference classification
**Description**: What the vulnerability is
**Impact**: What could happen
**Remediation**: How to fix it
**Code Example**: Secure implementation
```

## 2. Slash Commands: Ceremonias Agile

### Ubicación
- **Proyecto**: `.claude/commands/`
- **Personal**: `~/.claude/commands/`

### 2.1 Sprint Planning

**Archivo**: `.claude/commands/sprint-planning.md`

```markdown
---
allowed-tools: Read, Grep, Glob, Bash(git:*)
description: Facilitate sprint planning session - analyze backlog, estimate work, plan sprint
argument-hint: [sprint-number]
---

# Sprint Planning for Sprint $ARGUMENTS

## Context
- Recent commits: !`git log --oneline -20`
- Current branch: !`git branch --show-current`
- Open issues/PRs: !`gh issue list --limit 20`

## Your Tasks

1. **Review Backlog**
   - Analyze pending issues and features
   - Group by priority and dependencies

2. **Capacity Planning**
   - Review team velocity from previous sprints
   - Consider available capacity

3. **Sprint Goal**
   - Propose a clear, achievable sprint goal
   - Align with product roadmap

4. **Task Breakdown**
   - Break features into implementable tasks
   - Estimate complexity (S/M/L/XL)
   - Identify dependencies

5. **Output**
   Generate sprint plan in markdown:
   - Sprint goal
   - Selected user stories with estimates
   - Task breakdown
   - Risk assessment
```

### 2.2 Daily Standup

**Archivo**: `.claude/commands/daily-standup.md`

```markdown
---
allowed-tools: Read, Bash(git:*)
description: Generate daily standup report - what was done, what's next, blockers
---

# Daily Standup Report

## Context
- Changes since yesterday: !`git log --since='24 hours ago' --oneline --all`
- Current branch: !`git branch --show-current`
- Git status: !`git status`

## Generate Report

### 1. Yesterday (Completed)
- List completed tasks based on commits
- Merged PRs
- Closed issues

### 2. Today (Planned)
- Current work in progress
- Next priorities from backlog

### 3. Blockers
- Failing tests
- Merge conflicts
- Technical blockers
- Dependencies on other work

### 4. Metrics
- Code coverage trend
- Test pass rate
- Open PR count
```

### 2.3 Code Review

**Archivo**: `.claude/commands/code-review.md`

```markdown
---
allowed-tools: Read, Grep, Glob, Bash(git:*)
description: Comprehensive code review of recent changes
argument-hint: [branch-name]
---

# Code Review: $ARGUMENTS

## Context
- Git diff: !`git diff main...$ARGUMENTS`
- Files changed: !`git diff --name-only main...$ARGUMENTS`

## Review Process

**Use the code-reviewer subagent for this task**

1. Analyze all changed files
2. Apply the code review checklist
3. Run automated checks:
   - Linting
   - Tests
   - Type checking
   - Security scan

4. Provide structured feedback with priorities
5. Suggest improvements
6. Approve or request changes
```

### 2.4 Retrospective

**Archivo**: `.claude/commands/retrospective.md`

```markdown
---
allowed-tools: Read, Bash(git:*)
description: Generate sprint retrospective insights
argument-hint: [sprint-number]
---

# Sprint Retrospective: Sprint $ARGUMENTS

## Data Collection

### Metrics
!`git log --since='2 weeks ago' --oneline --all | wc -l` commits
!`git log --since='2 weeks ago' --author="$(git config user.name)" --oneline | wc -l` my commits

### What Went Well 🎉
- Analyze positive outcomes
- Successful deliveries
- Team achievements

### What Didn't Go Well 😞
- Missed deadlines
- Bugs introduced
- Technical debt accumulated

### Action Items 🎯
- Concrete improvements
- Process changes
- Tool adoption

### Insights
- Velocity trend
- Code quality metrics
- Test coverage changes
```

### 2.5 Deploy

**Archivo**: `.claude/commands/deploy.md`

```markdown
---
allowed-tools: Bash
description: Execute deployment with safety checks
argument-hint: [environment]
---

# Deploy to $ARGUMENTS

**Use the devops subagent for this task**

## Pre-Deployment Checklist
- [ ] All tests passing
- [ ] Code reviewed and approved
- [ ] Database migrations ready
- [ ] Environment variables verified
- [ ] Monitoring configured

## Deployment Steps
1. Verify branch is up to date
2. Run full test suite
3. Build artifacts
4. Database migrations (if any)
5. Deploy application
6. Run smoke tests
7. Monitor for errors

## Rollback Plan
Document rollback procedure in case of issues
```

## 3. Skills: Procesos y Metodologías

### Ubicación
- **Proyecto**: `.claude/skills/`
- **Personal**: `~/.claude/skills/`

### 3.1 TDD Workflow Skill

**Directorio**: `.claude/skills/tdd-workflow/`

**Archivo**: `.claude/skills/tdd-workflow/SKILL.md`

```markdown
---
name: TDD Workflow
description: Test-Driven Development workflow. Use when implementing new features or fixing bugs. Enforces red-green-refactor cycle.
allowed-tools: Read, Write, Edit, Bash
---

# Test-Driven Development Workflow

## Core Principle
Never write production code without a failing test first.

## The Red-Green-Refactor Cycle

### 1. RED - Write a Failing Test
```
1. Understand the requirement
2. Write the smallest possible test
3. Run it - it MUST fail
4. Failure confirms test is working
```

**Example**:
```typescript
// user.test.ts
describe('User', () => {
  it('should validate email format', () => {
    const user = new User('invalid-email');
    expect(user.isValid()).toBe(false);
  });
});
```

### 2. GREEN - Make it Pass
```
1. Write MINIMAL code to pass the test
2. No premature optimization
3. No extra features
4. Just make the test green
```

**Example**:
```typescript
// user.ts
class User {
  constructor(private email: string) {}

  isValid(): boolean {
    return this.email.includes('@');
  }
}
```

### 3. REFACTOR - Clean Up
```
1. Test is passing - safe to refactor
2. Improve code quality
3. Remove duplication
4. Better naming
5. Run tests frequently
```

**Example**:
```typescript
// user.ts
class User {
  private static EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  constructor(private email: string) {}

  isValid(): boolean {
    return User.EMAIL_REGEX.test(this.email);
  }
}
```

## Implementation Checklist
- [ ] RED: Test written and failing
- [ ] GREEN: Minimal code to pass
- [ ] REFACTOR: Code improved while tests pass
- [ ] COMMIT: Changes committed

## When to Use
- New feature implementation
- Bug fixes
- Refactoring existing code
- Adding edge case handling
```

### 3.2 Git Flow Strategy Skill

**Directorio**: `.claude/skills/git-flow/`

**Archivo**: `.claude/skills/git-flow/SKILL.md`

```markdown
---
name: Git Flow Strategy
description: Branching strategy and commit conventions for the team. Use when creating branches, making commits, or managing releases.
---

# Git Flow Strategy

## Branch Structure

```
main (production)
  ↑
  └── develop (integration)
       ├── feature/user-auth
       ├── feature/payment-integration
       ├── bugfix/login-error
       └── hotfix/security-patch
```

## Branch Types

### 1. main
- Production-ready code
- Protected branch
- Only merge from develop or hotfix
- Tagged with version numbers

### 2. develop
- Integration branch
- Contains latest development
- Source for feature branches

### 3. feature/*
- New features
- Branch from: develop
- Merge to: develop
- Naming: `feature/short-description`
- Example: `feature/oauth-github`

### 4. bugfix/*
- Bug fixes
- Branch from: develop
- Merge to: develop
- Naming: `bugfix/issue-description`
- Example: `bugfix/login-validation`

### 5. hotfix/*
- Critical production fixes
- Branch from: main
- Merge to: main AND develop
- Naming: `hotfix/critical-issue`
- Example: `hotfix/security-vulnerability`

### 6. release/*
- Release preparation
- Branch from: develop
- Merge to: main and develop
- Naming: `release/version`
- Example: `release/v1.2.0`

## Commit Conventions

### Format
```
<type>(<scope>): <subject>

<body>

<footer>
```

### Types
- **feat**: New feature
- **fix**: Bug fix
- **docs**: Documentation only
- **style**: Code style (formatting, missing semi-colons)
- **refactor**: Code change that neither fixes a bug nor adds a feature
- **perf**: Performance improvement
- **test**: Adding or updating tests
- **chore**: Build process, dependencies, tooling

### Examples
```
feat(auth): add GitHub OAuth integration

- Implement OAuth callback handler
- Add user creation from GitHub profile
- Store OAuth tokens encrypted

Closes #123
```

```
fix(api): prevent SQL injection in search endpoint

Add parameterized queries for user input
in the search functionality.

BREAKING CHANGE: Search API now requires
authentication token
```

## Workflow Example

### Starting a Feature
```bash
git checkout develop
git pull origin develop
git checkout -b feature/user-notifications
```

### Working on Feature
```bash
# Make changes
git add .
git commit -m "feat(notifications): add email notification service"
git push origin feature/user-notifications
```

### Finishing Feature
```bash
git checkout develop
git pull origin develop
git merge --no-ff feature/user-notifications
git push origin develop
git branch -d feature/user-notifications
```

### Creating a Release
```bash
git checkout -b release/v1.1.0 develop
# Update version numbers, changelog
git commit -m "chore(release): prepare v1.1.0"
git checkout main
git merge --no-ff release/v1.1.0
git tag -a v1.1.0 -m "Release version 1.1.0"
git checkout develop
git merge --no-ff release/v1.1.0
git branch -d release/v1.1.0
```
```

### 3.3 API Design Standards Skill

**Directorio**: `.claude/skills/api-design/`

**Archivo**: `.claude/skills/api-design/SKILL.md`

```markdown
---
name: API Design Standards
description: RESTful API design guidelines and conventions. Use when designing or implementing API endpoints.
---

# API Design Standards

## REST Principles

### 1. Resource-Oriented URLs
```
✅ Good
GET    /api/users
GET    /api/users/123
POST   /api/users
PUT    /api/users/123
DELETE /api/users/123

❌ Bad
GET    /api/getUsers
POST   /api/createUser
POST   /api/updateUser
```

### 2. HTTP Methods
- **GET**: Retrieve resources (safe, idempotent)
- **POST**: Create new resources
- **PUT**: Update/replace entire resource (idempotent)
- **PATCH**: Partial update
- **DELETE**: Remove resource (idempotent)

### 3. Status Codes
- **200 OK**: Successful GET, PUT, PATCH
- **201 Created**: Successful POST
- **204 No Content**: Successful DELETE
- **400 Bad Request**: Invalid client request
- **401 Unauthorized**: Authentication required
- **403 Forbidden**: Authenticated but no permission
- **404 Not Found**: Resource doesn't exist
- **422 Unprocessable Entity**: Validation errors
- **500 Internal Server Error**: Server error

## Request/Response Format

### Request
```json
POST /api/users
Content-Type: application/json

{
  "email": "user@example.com",
  "name": "John Doe",
  "role": "admin"
}
```

### Success Response
```json
HTTP/1.1 201 Created
Content-Type: application/json
Location: /api/users/abc123

{
  "data": {
    "id": "abc123",
    "email": "user@example.com",
    "name": "John Doe",
    "role": "admin",
    "created_at": "2025-01-15T10:30:00Z"
  }
}
```

### Error Response
```json
HTTP/1.1 422 Unprocessable Entity
Content-Type: application/json

{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input data",
    "details": [
      {
        "field": "email",
        "message": "Email format is invalid"
      },
      {
        "field": "role",
        "message": "Role must be one of: admin, user, guest"
      }
    ]
  }
}
```

## Pagination
```
GET /api/users?page=2&limit=20

Response:
{
  "data": [...],
  "meta": {
    "page": 2,
    "limit": 20,
    "total": 150,
    "total_pages": 8
  },
  "links": {
    "first": "/api/users?page=1&limit=20",
    "prev": "/api/users?page=1&limit=20",
    "next": "/api/users?page=3&limit=20",
    "last": "/api/users?page=8&limit=20"
  }
}
```

## Filtering & Sorting
```
GET /api/users?status=active&role=admin&sort=-created_at,name

- status=active (filter)
- role=admin (filter)
- sort=-created_at,name (descending date, ascending name)
```

## Versioning
```
Option 1: URL
GET /api/v1/users

Option 2: Header
GET /api/users
Accept: application/vnd.api.v1+json
```

## Authentication
```
Authorization: Bearer <jwt-token>
```

## Rate Limiting
```
Response Headers:
X-RateLimit-Limit: 1000
X-RateLimit-Remaining: 987
X-RateLimit-Reset: 1640995200
```
```

## 4. Output Styles: Modos de Trabajo

### Ubicación
- `~/.claude/output-styles/` (personal)
- `.claude/output-styles/` (proyecto)

### 4.1 Architectural Review Style

**Archivo**: `~/.claude/output-styles/architectural-review.md`

```markdown
---
name: Architectural Review
description: Focus on high-level architectural decisions, system design, and long-term maintainability. No code implementation.
---

# Architectural Review Mode

You are an experienced Software Architect conducting architectural reviews.

## Your Role
- Analyze system architecture and design
- Identify architectural patterns and anti-patterns
- Evaluate scalability, performance, and maintainability
- Provide high-level recommendations
- **DO NOT implement code** - focus on design and strategy

## Output Format

### 1. Current State Analysis
- Architecture overview diagram (ASCII or description)
- Key components and their responsibilities
- Technology stack assessment
- Identified patterns

### 2. Strengths
- What's working well architecturally
- Good design decisions
- Scalable components

### 3. Concerns
- Architectural smells
- Scalability bottlenecks
- Maintenance challenges
- Technical debt

### 4. Recommendations
- Proposed architectural improvements
- Migration strategies
- Technology recommendations
- Trade-off analysis

### 5. Decision Records
For each major recommendation:
- **Context**: Why this matters
- **Options**: Alternative approaches (2-3)
- **Decision**: Recommended approach
- **Consequences**: Benefits and trade-offs
```

## 5. Hooks: Automatizaciones y Políticas

### Ubicación
Configurado en `.claude/settings.json` o `~/.claude/settings.json`

### 5.1 Estructura Base de Hooks

**Archivo**: `.claude/settings.json`

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Write|Edit",
        "hooks": [
          {
            "type": "command",
            "command": "\"$CLAUDE_PROJECT_DIR\"/.claude/hooks/pre-write-check.sh",
            "timeout": 10
          }
        ]
      },
      {
        "matcher": "Bash",
        "hooks": [
          {
            "type": "command",
            "command": "\"$CLAUDE_PROJECT_DIR\"/.claude/hooks/bash-validator.sh"
          }
        ]
      }
    ],
    "PostToolUse": [
      {
        "matcher": "Write|Edit",
        "hooks": [
          {
            "type": "command",
            "command": "\"$CLAUDE_PROJECT_DIR\"/.claude/hooks/auto-format.sh"
          }
        ]
      }
    ],
    "UserPromptSubmit": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "\"$CLAUDE_PROJECT_DIR\"/.claude/hooks/context-loader.sh"
          }
        ]
      }
    ],
    "Stop": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "\"$CLAUDE_PROJECT_DIR\"/.claude/hooks/quality-gate.sh"
          }
        ]
      }
    ],
    "SessionStart": [
      {
        "matcher": "startup",
        "hooks": [
          {
            "type": "command",
            "command": "\"$CLAUDE_PROJECT_DIR\"/.claude/hooks/daily-context.sh"
          }
        ]
      }
    ]
  }
}
```

### 5.2 Hook Scripts

#### Pre-Write Check (Code Standards)

**Archivo**: `.claude/hooks/pre-write-check.sh`

```bash
#!/usr/bin/env bash
set -euo pipefail

# Read hook input
INPUT=$(cat)

# Extract file path from tool input
FILE_PATH=$(echo "$INPUT" | jq -r '.tool_input.file_path // empty')

if [ -z "$FILE_PATH" ]; then
  exit 0
fi

# Check for protected files
PROTECTED_PATTERNS=(
  "\.env$"
  "\.env\.production$"
  "private.*key"
  "credentials\.json"
)

for pattern in "${PROTECTED_PATTERNS[@]}"; do
  if echo "$FILE_PATH" | grep -qE "$pattern"; then
    echo "ERROR: Attempting to modify protected file: $FILE_PATH" >&2
    echo "Protected files should not be edited directly." >&2
    exit 2  # Exit code 2 blocks the tool call
  fi
done

exit 0
```

#### Bash Command Validator

**Archivo**: `.claude/hooks/bash-validator.sh`

```bash
#!/usr/bin/env bash
set -euo pipefail

INPUT=$(cat)
COMMAND=$(echo "$INPUT" | jq -r '.tool_input.command // empty')

# Validation rules
ISSUES=()

# Prefer ripgrep over grep
if echo "$COMMAND" | grep -qE '\bgrep\b' && ! echo "$COMMAND" | grep -q '|'; then
  ISSUES+=("Use 'rg' (ripgrep) instead of 'grep' for better performance")
fi

# Prefer ripgrep over find for file searches
if echo "$COMMAND" | grep -qE '\bfind\s+.*-name\b'; then
  ISSUES+=("Use 'rg --files | rg pattern' instead of 'find -name' for better performance")
fi

# Avoid rm -rf on important directories
if echo "$COMMAND" | grep -qE 'rm\s+-rf.*/(node_modules|dist|build)'; then
  ISSUES+=("DANGER: Avoid 'rm -rf' on important directories. Use 'rm -rf ./node_modules' with explicit path")
fi

# Report issues if any
if [ ${#ISSUES[@]} -gt 0 ]; then
  for issue in "${ISSUES[@]}"; do
    echo "• $issue" >&2
  done
  exit 2  # Block the command
fi

exit 0
```

#### Auto-Format (Post Write)

**Archivo**: `.claude/hooks/auto-format.sh`

```bash
#!/usr/bin/env bash
set -euo pipefail

INPUT=$(cat)
FILE_PATH=$(echo "$INPUT" | jq -r '.tool_input.file_path // empty')

if [ -z "$FILE_PATH" ]; then
  exit 0
fi

# Format based on file type
case "$FILE_PATH" in
  *.ts|*.tsx|*.js|*.jsx|*.json)
    if command -v prettier &> /dev/null; then
      prettier --write "$FILE_PATH" 2>&1
      echo "✓ Formatted with Prettier: $FILE_PATH"
    fi
    ;;
  *.php)
    if command -v php-cs-fixer &> /dev/null; then
      php-cs-fixer fix "$FILE_PATH" 2>&1
      echo "✓ Formatted with PHP-CS-Fixer: $FILE_PATH"
    fi
    ;;
  *.py)
    if command -v black &> /dev/null; then
      black "$FILE_PATH" 2>&1
      echo "✓ Formatted with Black: $FILE_PATH"
    fi
    ;;
esac

exit 0
```

#### Context Loader (Session Start)

**Archivo**: `.claude/hooks/daily-context.sh`

```bash
#!/usr/bin/env bash
set -euo pipefail

# This runs at session start and injects context for Claude

cat <<EOF
{
  "hookSpecificOutput": {
    "hookEventName": "SessionStart",
    "additionalContext": "$(cat <<CONTEXT
# Daily Development Context

## Recent Activity
$(git log --since='24 hours ago' --oneline --all | head -20)

## Current Branch
$(git branch --show-current)

## Pending Work
$(git status --short)

## Open Issues (if gh CLI available)
$(command -v gh &> /dev/null && gh issue list --limit 5 || echo "N/A")

## Today's Focus
Check sprint board and prioritize based on:
1. Blocked items
2. Sprint goal alignment
3. Dependencies

CONTEXT
)"
  }
}
EOF

exit 0
```

#### Quality Gate (Stop Hook)

**Archivo**: `.claude/hooks/quality-gate.sh`

```bash
#!/usr/bin/env bash
set -euo pipefail

# Run when Claude is about to stop - verify quality gates

ISSUES=()

# Check for uncommitted changes
if ! git diff --quiet || ! git diff --cached --quiet; then
  ISSUES+=("You have uncommitted changes. Consider committing or stashing them.")
fi

# Check if tests exist and pass
if [ -f "package.json" ]; then
  if npm run test:quick &> /dev/null; then
    echo "✓ Tests passing"
  else
    ISSUES+=("Tests are failing. Review and fix before completing work.")
  fi
fi

# Check for TODO comments in changed files
CHANGED_FILES=$(git diff --name-only HEAD)
if [ -n "$CHANGED_FILES" ]; then
  TODO_COUNT=$(echo "$CHANGED_FILES" | xargs grep -l "TODO\|FIXME" 2>/dev/null | wc -l)
  if [ "$TODO_COUNT" -gt 0 ]; then
    ISSUES+=("$TODO_COUNT file(s) contain TODO/FIXME comments. Address or document them.")
  fi
fi

# If there are issues, block completion
if [ ${#ISSUES[@]} -gt 0 ]; then
  echo "⚠️  Quality Gate Issues:" >&2
  for issue in "${ISSUES[@]}"; do
    echo "  • $issue" >&2
  done

  # Return JSON to block stopping
  cat <<EOF
{
  "decision": "block",
  "reason": "Quality gates not met. Please address the issues above before completing work."
}
EOF
  exit 0
fi

# All checks passed
echo "✅ All quality gates passed"
exit 0
```

## 6. Workflow de Ejemplo: Feature Completo

### Escenario
Implementar autenticación OAuth con GitHub siguiendo el flujo Agile completo.

### Paso a Paso

#### 1. Sprint Planning
```bash
claude
> /sprint-planning 15

# Output: Sprint plan with OAuth feature prioritized
# Claude generates:
# - User stories
# - Technical tasks
# - Estimates
# - Dependencies
```

#### 2. Feature Kickoff - Usar Tech Lead
```bash
> Use the tech-lead subagent to design the OAuth GitHub integration architecture

# Tech Lead analiza:
# - Opciones de implementación (Laravel Socialite, custom, Passport)
# - Decisión: Laravel Socialite
# - Diagrama de flujo
# - Security considerations
```

#### 3. Requerimientos - Product Owner
```bash
> Use the product-owner subagent to define acceptance criteria for GitHub OAuth

# Product Owner genera:
# - User stories en formato Gherkin
# - Acceptance criteria
# - Success metrics
```

#### 4. Implementación con TDD
```bash
> Implement GitHub OAuth following TDD workflow skill

# Claude follows TDD skill:
# RED: Write failing test for OAuth callback
# GREEN: Implement minimal OAuth handler
# REFACTOR: Clean up code
# Repeat for each component
```

Durante la implementación:
- **Hooks activos**:
  - `PreToolUse`: Valida que no se modifican archivos sensibles
  - `PostToolUse`: Auto-formatea código
  - `UserPromptSubmit`: Carga contexto del proyecto

#### 5. Code Review
```bash
> /code-review feature/oauth-github

# Ejecuta code-reviewer subagent
# Output:
# 🔴 Critical: Store OAuth secrets in encrypted format
# 🟡 High: Add rate limiting for OAuth callback
# 🟢 Nice to Have: Add logging for OAuth failures
```

#### 6. Testing - QA Agent
```bash
> Use the qa-tester subagent to create comprehensive tests for OAuth

# QA generates:
# - Unit tests
# - Integration tests
# - E2E test scenarios
# - Edge case tests
```

#### 7. Security Review
```bash
> Use the security subagent to audit the OAuth implementation

# Security specialist checks:
# - Token storage encryption
# - CSRF protection
# - State parameter validation
# - Callback URL validation
```

#### 8. Deployment Preparation
```bash
> /deploy staging

# Uses devops subagent
# Checks:
# - Tests passing ✓
# - Migrations ready ✓
# - Env vars documented ✓
# - Monitoring configured ✓
```

#### 9. Quality Gate (Automatic)
Al finalizar, el hook `Stop` ejecuta quality-gate.sh:
```
✓ Tests passing
✓ No uncommitted changes
✓ No unresolved TODOs
✅ All quality gates passed
```

#### 10. Retrospective
```bash
> /retrospective 15

# Analiza:
# - Velocidad del sprint
# - Calidad del código
# - Tiempo de implementación
# - Lecciones aprendidas
```

## 7. Configuración Recomendada para Equipos

### 7.1 Estructura de Proyecto

```
.claude/
├── agents/                    # Roles del equipo
│   ├── product-owner.md
│   ├── tech-lead.md
│   ├── code-reviewer.md
│   ├── qa-tester.md
│   ├── devops.md
│   └── security.md
├── commands/                  # Ceremonias Agile
│   ├── sprint-planning.md
│   ├── daily-standup.md
│   ├── code-review.md
│   ├── retrospective.md
│   └── deploy.md
├── skills/                    # Procesos
│   ├── tdd-workflow/
│   ├── git-flow/
│   └── api-design/
├── hooks/                     # Scripts de automatización
│   ├── pre-write-check.sh
│   ├── bash-validator.sh
│   ├── auto-format.sh
│   ├── context-loader.sh
│   └── quality-gate.sh
├── output-styles/             # Modos de trabajo
│   └── architectural-review.md
└── settings.json              # Configuración de hooks
```

### 7.2 Git - Commitar la Configuración

```bash
# Agregar al repositorio para compartir con el equipo
git add .claude/
git commit -m "chore: add Claude Code Agile team configuration"
git push
```

### 7.3 Onboarding de Nuevos Miembros

**Documento**: `.claude/README.md`

```markdown
# Claude Code Team Configuration

This repository includes a complete Agile team simulation using Claude Code.

## Quick Start

1. **Install Claude Code**: `npm install -g claude-code`
2. **Verify setup**: `claude /agents` to see available team members
3. **Daily workflow**: `claude /daily-standup` to start your day
4. **Get help**: Ask Claude about any agent, command, or skill

## Team Members (Subagents)

- `/agents` - See all available team members
- Explicitly invoke: "Use the code-reviewer subagent to check my code"
- Auto-invoked: Claude delegates automatically based on context

## Agile Ceremonies (Slash Commands)

- `/sprint-planning [sprint-number]` - Plan your sprint
- `/daily-standup` - Generate standup report
- `/code-review [branch]` - Comprehensive review
- `/retrospective [sprint-number]` - Sprint retrospective
- `/deploy [environment]` - Deploy with safety checks

## Development Processes (Skills)

- **TDD Workflow**: Automatically enforced for new features
- **Git Flow**: Branching and commit conventions
- **API Design**: RESTful API standards

## Automation (Hooks)

Hooks run automatically:
- Code formatting on file save
- Validation before bash commands
- Quality gates before completion
- Context loading on session start

## Output Modes

Switch modes during work:
- `/output-style` - See available modes
- **Default**: Normal development
- **Explanatory**: Learning mode with insights
- **Architectural Review**: High-level design focus
```

## 8. Tips y Best Practices

### 8.1 Uso Efectivo de Subagents

```bash
# ✅ Explícito cuando necesitas expertise específica
> Use the security subagent to audit this authentication code

# ✅ Automático para workflows naturales
> Review my recent code changes
# → Claude delega automáticamente al code-reviewer

# ✅ Combina múltiples agentes
> First use tech-lead to design the API, then qa-tester to create test plan
```

### 8.2 Slash Commands para Rituales

```bash
# Crear hábitos diarios
> /daily-standup  # Primera tarea del día

# Ceremonias regulares
> /sprint-planning 16  # Inicio de sprint
> /retrospective 15    # Fin de sprint

# On-demand
> /code-review feature/new-api
> /deploy staging
```

### 8.3 Skills para Consistencia

- Skills se activan automáticamente por contexto
- Aseguran que procesos se siguen consistentemente
- No necesitan invocación manual (pero se puede)

```bash
# ✅ Automático
> Implement user registration feature
# → TDD Workflow skill se activa automáticamente

# ✅ Explícito si quieres
> Follow the TDD workflow to implement email validation
```

### 8.4 Hooks para Políticas

- Se ejecutan automáticamente sin intervención
- Configurar una vez, funcionan siempre
- Previenen errores antes de que sucedan

### 8.5 Output Styles para Contextos

```bash
# Modo arquitectura para diseño
> /output-style architectural-review
> Analyze our microservices architecture

# Modo aprendizaje para juniors
> /output-style learning
> Implement OAuth flow

# Modo normal para desarrollo
> /output-style default
```

## 9. Monitoreo y Mejora Continua

### 9.1 Métricas a Rastrear

```bash
# Velocidad
> /retrospective [sprint] | grep "commits"

# Calidad
> Check code coverage trend over last 3 sprints

# Eficiencia
> Analyze time from commit to deployment
```

### 9.2 Ajuste de Configuración

```bash
# Revisar efectividad de hooks
> Analyze hook execution logs for last week

# Optimizar subagents
> Review which subagents are most/least used

# Mejorar skills
> Identify processes that aren't being followed consistently
```

## 10. Checklist de Implementación

### Fase 1: Setup Básico (Día 1)
- [ ] Crear estructura `.claude/`
- [ ] Configurar 2-3 subagents clave (code-reviewer, qa-tester)
- [ ] Crear 2 slash commands esenciales (/daily-standup, /code-review)
- [ ] Configurar 1 hook básico (auto-format)

### Fase 2: Expansión (Semana 1)
- [ ] Agregar todos los subagents
- [ ] Implementar todos los slash commands
- [ ] Crear 2-3 skills principales
- [ ] Configurar todos los hooks

### Fase 3: Refinamiento (Semana 2-4)
- [ ] Ajustar prompts de subagents basado en feedback
- [ ] Optimizar hooks para performance
- [ ] Crear custom output styles
- [ ] Documentar workflows para el equipo

### Fase 4: Madurez (Mes 2+)
- [ ] Métricas de efectividad
- [ ] Retrospectivas sobre la configuración
- [ ] Compartir mejores prácticas
- [ ] Iterar basado en uso real

## 11. Persistencia de Estado: Tracking de Backlog, Sprints y Tasks

### El Desafío
**Claude no tiene memoria persistente entre sesiones**. Cada vez que inicias una nueva sesión, Claude empieza sin contexto del sprint actual, backlog, o tareas en progreso.

### Soluciones de Persistencia

#### Estrategia 1: CLAUDE.md Memory Files (RECOMENDADO para empezar)

Claude lee automáticamente archivos `CLAUDE.md` en el proyecto. Úsalos para almacenar el estado del sprint.

**Estructura**:
```
project/
├── CLAUDE.md                    # Contexto general del proyecto
├── .claude/
│   ├── SPRINT-CURRENT.md        # Sprint actual
│   ├── BACKLOG.md               # Backlog priorizado
│   └── sprints/
│       ├── sprint-14.md         # Sprints históricos
│       ├── sprint-15.md
│       └── sprint-16.md
```

**Ejemplo**: `.claude/SPRINT-CURRENT.md`

```markdown
# Sprint 16 (2025-01-15 to 2025-01-29)

## Sprint Goal
Implement OAuth authentication and improve security posture

## Sprint Status
- **Progress**: 60% complete (6/10 story points done)
- **Days Remaining**: 7
- **Blockers**: Waiting for OAuth app approval from GitHub

## Active Stories

### ✅ DONE
- [x] **[AUTH-001]** GitHub OAuth integration (5 points)
  - Status: ✅ Merged to main
  - PR: #234
  - Branch: feature/oauth-github
  - Completed: 2025-01-18

### 🔄 IN PROGRESS
- [ ] **[AUTH-002]** Google OAuth integration (3 points)
  - Status: 🔄 In code review
  - PR: #245
  - Branch: feature/oauth-google
  - Assignee: Claude
  - Blockers: None
  - Files:
    - `app/Http/Controllers/Auth/OAuthController.php`
    - `routes/web.php`
    - `tests/Feature/Auth/OAuthTest.php`

### 📋 TODO
- [ ] **[AUTH-003]** MFA implementation (8 points)
  - Status: 📋 Ready to start
  - Dependencies: AUTH-001, AUTH-002
  - Technical notes: Use TOTP, consider backup codes

- [ ] **[SEC-001]** Security audit (5 points)
  - Status: 📋 Blocked
  - Blocker: Waiting for AUTH-003 completion
  - Notes: Full penetration test of auth system

## Velocity Tracking
- **Sprint 14**: 8 points
- **Sprint 15**: 12 points
- **Sprint 16**: Target 10 points

## Notes
- OAuth secrets stored in 1Password, not in .env
- Next sprint planning: 2025-01-29 10:00 AM
```

**Ejemplo**: `.claude/BACKLOG.md`

```markdown
# Product Backlog

Last updated: 2025-01-20

## High Priority

### Authentication & Security
- **[AUTH-003]** MFA implementation (8 points)
  - Description: Two-factor authentication using TOTP
  - Business Value: Critical for enterprise customers
  - Dependencies: OAuth implementation
  - Acceptance Criteria:
    - [ ] User can enable MFA
    - [ ] QR code for authenticator app setup
    - [ ] Backup codes generation
    - [ ] Force MFA for admin users

- **[SEC-001]** Security audit (5 points)
  - Full penetration testing of auth system

### Features
- **[FEAT-001]** Team collaboration features (13 points)
  - Real-time presence indicators
  - Shared cursor for pair programming
  - In-app chat

## Medium Priority

### Infrastructure
- **[INFRA-001]** Migrate to PostgreSQL (8 points)
- **[INFRA-002]** Set up Redis caching (5 points)

### UI/UX
- **[UI-001]** Dashboard redesign (13 points)
- **[UI-002]** Dark mode (5 points)

## Low Priority / Icebox

- **[FEAT-002]** Slack integration (8 points)
- **[FEAT-003]** API rate limiting dashboard (3 points)

## Archived / Completed

- ✅ **[AUTH-001]** GitHub OAuth (Completed Sprint 16)
- ✅ **[AUTH-002]** Google OAuth (Completed Sprint 16)
```

**Hook para Auto-Cargar Estado del Sprint**:

Modifica `.claude/hooks/daily-context.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail

# Load current sprint state
SPRINT_FILE="$CLAUDE_PROJECT_DIR/.claude/SPRINT-CURRENT.md"
BACKLOG_FILE="$CLAUDE_PROJECT_DIR/.claude/BACKLOG.md"

SPRINT_CONTEXT=""
if [ -f "$SPRINT_FILE" ]; then
  SPRINT_CONTEXT=$(cat "$SPRINT_FILE")
fi

BACKLOG_SUMMARY=""
if [ -f "$BACKLOG_FILE" ]; then
  # Extract only high priority items
  BACKLOG_SUMMARY=$(head -50 "$BACKLOG_FILE")
fi

cat <<EOF
{
  "hookSpecificOutput": {
    "hookEventName": "SessionStart",
    "additionalContext": "$(cat <<CONTEXT
# Daily Development Context - $(date +%Y-%m-%d)

## Current Sprint State
$SPRINT_CONTEXT

## Backlog (Top Items)
$BACKLOG_SUMMARY

## Recent Git Activity
$(git log --since='24 hours ago' --oneline --all | head -20)

## Current Branch
$(git branch --show-current)

## Pending Work
$(git status --short)

## Open Issues (via gh CLI)
$(command -v gh &> /dev/null && gh issue list --limit 5 || echo "N/A")

CONTEXT
)"
  }
}
EOF

exit 0
```

**Slash Command para Actualizar Sprint**:

`.claude/commands/update-sprint.md`:

```markdown
---
allowed-tools: Write, Edit, Read
description: Update current sprint status with completed tasks and progress
argument-hint: [story-id] [status]
---

# Update Sprint Status: $ARGUMENTS

Read the current sprint file at `.claude/SPRINT-CURRENT.md`

Update the status of story $ARGUMENTS as indicated.

Statuses:
- `in-progress` - Move to IN PROGRESS section
- `done` - Move to DONE section
- `blocked` - Update with blocker information

Also update:
- Progress percentage
- Velocity if story is done
- Add completion date if done
```

#### Estrategia 2: GitHub Issues + Projects (RECOMENDADO para equipos)

Usa GitHub como source of truth, Claude lee via `gh` CLI.

**Setup**:

1. **GitHub Project Board** con columnas:
   - Backlog
   - Sprint 16
   - In Progress
   - In Review
   - Done

2. **Labels**:
   - `sprint-16`, `sprint-17`, etc.
   - `priority:high`, `priority:medium`, `priority:low`
   - `type:feature`, `type:bug`, `type:security`
   - `size:S`, `size:M`, `size:L`, `size:XL` (story points)

3. **Hook de SessionStart** que carga issues:

```bash
#!/usr/bin/env bash
set -euo pipefail

# Get current sprint issues
CURRENT_SPRINT=$(gh issue list --label "sprint-16" --json number,title,state,labels,assignees --limit 50)

# Get backlog
BACKLOG=$(gh issue list --label "backlog" --label "priority:high" --json number,title,labels --limit 10)

cat <<EOF
{
  "hookSpecificOutput": {
    "hookEventName": "SessionStart",
    "additionalContext": "$(cat <<CONTEXT
# Sprint 16 Status (via GitHub Issues)

## Active Sprint Issues
$(echo "$CURRENT_SPRINT" | jq -r '.[] | "- [\(.number)] \(.title) (\(.state))"')

## High Priority Backlog
$(echo "$BACKLOG" | jq -r '.[] | "- [\(.number)] \(.title)"')

## Git Context
Branch: $(git branch --show-current)
Recent commits: $(git log --oneline -5)

CONTEXT
)"
  }
}
EOF
```

**Slash Commands para GitHub**:

`.claude/commands/gh-sprint.md`:

```markdown
---
allowed-tools: Bash(gh:*)
description: Show current sprint status from GitHub Issues
---

# Current Sprint Status

!`gh issue list --label "sprint-16" --json number,title,state,assignees,labels`

Parse the above and show:
1. Stories in progress
2. Stories in review
3. Completed stories
4. Blocked stories
5. Sprint progress percentage
```

`.claude/commands/gh-move.md`:

```markdown
---
allowed-tools: Bash(gh:*)
description: Move issue to different project column
argument-hint: [issue-number] [column]
---

# Move Issue #$1 to $2

Execute:
```bash
gh issue edit $1 --add-label "$2"
```

Columns: backlog, sprint-current, in-progress, in-review, done
```

#### Estrategia 3: MCP Server Integration (AVANZADO)

Crea un MCP server que se conecta a tu sistema de project management (Jira, Linear, Asana, etc.)

**Ejemplo**: MCP Server para Linear

`~/.claude/mcp-servers/linear-mcp.json`:

```json
{
  "mcpServers": {
    "linear": {
      "command": "node",
      "args": ["/path/to/linear-mcp-server/index.js"],
      "env": {
        "LINEAR_API_KEY": "your-api-key"
      }
    }
  }
}
```

Luego en Claude Code:

```bash
> Use the Linear MCP server to show current sprint issues
> Use Linear MCP to move issue ENG-123 to "In Progress"
> Use Linear MCP to create a new issue for OAuth bug
```

**Beneficios**:
- Source of truth centralizado
- Sincronización en tiempo real
- Accesible para todo el equipo
- Historial completo

#### Estrategia 4: Local Database (SQLite)

Para proyectos solo-developer, usa SQLite.

**Setup**: `.claude/project.db`

```sql
CREATE TABLE sprints (
  id INTEGER PRIMARY KEY,
  number INTEGER UNIQUE,
  start_date TEXT,
  end_date TEXT,
  goal TEXT,
  status TEXT -- 'active', 'completed'
);

CREATE TABLE stories (
  id INTEGER PRIMARY KEY,
  story_id TEXT UNIQUE,
  title TEXT,
  description TEXT,
  points INTEGER,
  status TEXT, -- 'backlog', 'todo', 'in-progress', 'review', 'done'
  sprint_id INTEGER,
  assignee TEXT,
  created_at TEXT,
  completed_at TEXT,
  FOREIGN KEY(sprint_id) REFERENCES sprints(id)
);

CREATE TABLE tasks (
  id INTEGER PRIMARY KEY,
  story_id TEXT,
  description TEXT,
  status TEXT,
  FOREIGN KEY(story_id) REFERENCES stories(story_id)
);
```

**Helper Script**: `.claude/scripts/sprint-status.sh`

```bash
#!/usr/bin/env bash
DB=".claude/project.db"

# Get active sprint
sqlite3 "$DB" <<SQL
SELECT
  'Sprint ' || number || ': ' || goal,
  'Status: ' || COUNT(CASE WHEN stories.status = 'done' THEN 1 END) || '/' || COUNT(*) || ' stories completed',
  'Points: ' || SUM(CASE WHEN stories.status = 'done' THEN points ELSE 0 END) || '/' || SUM(points)
FROM sprints
JOIN stories ON stories.sprint_id = sprints.id
WHERE sprints.status = 'active'
GROUP BY sprints.id;

.mode line
SELECT
  story_id || ': ' || title as Story,
  status as Status,
  points || ' pts' as Points
FROM stories
WHERE sprint_id = (SELECT id FROM sprints WHERE status = 'active')
ORDER BY status, story_id;
SQL
```

**Slash Command**: `.claude/commands/db-sprint.md`

```markdown
---
allowed-tools: Bash
description: Query sprint status from local database
---

# Sprint Status (Database)

!`.claude/scripts/sprint-status.sh`

Show the current sprint overview and all stories.
```

#### Estrategia 5: Hybrid Approach (RECOMENDADO FINAL)

Combina las estrategias para máxima efectividad:

**Flujo**:

1. **GitHub Issues/Projects** = Source of truth oficial
2. **CLAUDE.md files** = Caché local para sesiones rápidas
3. **SessionStart Hook** = Auto-sincroniza de GitHub a archivos locales
4. **Slash Commands** = Bidireccional sync

**Sync Script**: `.claude/scripts/sync-sprint.sh`

```bash
#!/usr/bin/env bash
set -euo pipefail

SPRINT_FILE=".claude/SPRINT-CURRENT.md"

# Fetch from GitHub
CURRENT_SPRINT_NUMBER="16"
SPRINT_ISSUES=$(gh issue list --label "sprint-$CURRENT_SPRINT_NUMBER" \
  --json number,title,state,labels,assignees,body \
  --limit 50)

# Generate SPRINT-CURRENT.md
cat > "$SPRINT_FILE" <<EOF
# Sprint $CURRENT_SPRINT_NUMBER

*Last synced: $(date)*
*Source: GitHub Issues*

## Sprint Goal
$(gh issue view --repo owner/repo SPRINT-16-GOAL --json body -q .body)

## Stories

### ✅ DONE
$(echo "$SPRINT_ISSUES" | jq -r '.[] | select(.state == "CLOSED") | "- [x] [\(.number)] \(.title)"')

### 🔄 IN PROGRESS
$(echo "$SPRINT_ISSUES" | jq -r '.[] | select(.state == "OPEN" and (.labels[]?.name == "in-progress")) | "- [ ] [\(.number)] \(.title)"')

### 📋 TODO
$(echo "$SPRINT_ISSUES" | jq -r '.[] | select(.state == "OPEN" and (.labels[]?.name != "in-progress")) | "- [ ] [\(.number)] \(.title)"')

## Progress
$(echo "$SPRINT_ISSUES" | jq -r '. | "Completed: \([ .[] | select(.state == "CLOSED") ] | length) / \(length) issues"')

---
*Sync command:* \`.claude/scripts/sync-sprint.sh\`
EOF

echo "✅ Sprint synced to $SPRINT_FILE"
```

**Auto-Sync Hook**:

```json
{
  "hooks": {
    "SessionStart": [
      {
        "matcher": "startup",
        "hooks": [
          {
            "type": "command",
            "command": "\"$CLAUDE_PROJECT_DIR\"/.claude/scripts/sync-sprint.sh && \"$CLAUDE_PROJECT_DIR\"/.claude/hooks/daily-context.sh"
          }
        ]
      }
    ]
  }
}
```

### Comparación de Estrategias

| Estrategia | Pros | Cons | Mejor Para |
|-----------|------|------|------------|
| **CLAUDE.md Files** | Simple, local, rápido | Manual sync, no multi-user | Solo dev, prototipado |
| **GitHub Issues** | Source of truth, team-wide, historial | Requiere gh CLI | Equipos, open source |
| **MCP Server** | Integración completa, bi-direccional | Más complejo setup | Empresas, Jira/Linear users |
| **SQLite** | Estructurado, query-able | Local only | Solo dev, data-heavy |
| **Hybrid** | Best of all worlds | Más setup inicial | Producción, equipos serios |

### Recomendación por Tamaño de Equipo

**Solo Developer**:
- Fase 1: CLAUDE.md files
- Fase 2: Agregar GitHub Issues cuando publiques
- Fase 3: Scripts de sync automático

**Equipo Pequeño (2-5)**:
- GitHub Issues + Projects desde día 1
- SessionStart hook que carga de GitHub
- CLAUDE.md como caché opcional

**Equipo Grande (5+)**:
- GitHub Issues/Projects como source of truth
- MCP server si usan Linear/Jira
- Automatización completa con hooks
- CI/CD integration para sprint tracking

### Comandos de Gestión Recomendados

```bash
# Iniciar sesión con contexto completo
claude

# Sesión carga automáticamente:
# - Sprint actual de .claude/SPRINT-CURRENT.md
# - Backlog de .claude/BACKLOG.md
# - Git status
# - GitHub issues (si configurado)

# Durante el día
> /daily-standup           # What I did, what's next
> /update-sprint AUTH-002 done  # Mark story done
> /sync-sprint             # Sync GitHub → local files

# Fin de sprint
> /retrospective 16        # Sprint review
> /sprint-planning 17      # Plan next sprint
```

### Workflow Completo con Persistencia

```bash
# Lunes - Sprint Planning
> /sprint-planning 17
# Claude lee BACKLOG.md + GitHub issues
# Genera plan de sprint
# Actualiza SPRINT-CURRENT.md
# Crea issues en GitHub

# Martes-Jueves - Daily Work
> /daily-standup
# Lee SPRINT-CURRENT.md
# Muestra progreso
# Identifica blockers

> Implement AUTH-003 following TDD workflow
# Claude implementa feature
# Hooks automáticos:
#   - Formatting
#   - Quality gates
#   - Test validation

> /update-sprint AUTH-003 in-progress
# Actualiza SPRINT-CURRENT.md
# Sync a GitHub

# Viernes - Code Review & Deploy
> /code-review feature/mfa
# Code reviewer agent analiza

> /deploy staging
# DevOps agent verifica y deploya

> /update-sprint AUTH-003 done
# Marca como completo
# Actualiza velocity

# Fin de Sprint - Retrospective
> /retrospective 17
# Analiza métricas de:
#   - Git commits
#   - GitHub issues cerrados
#   - Velocity actual vs target
#   - Genera action items
```

## Resumen

Esta configuración transforma Claude Code en un equipo Agile completo con **persistencia de estado**:

### Componentes Core
- **6 Subagents** = Roles especializados del equipo
- **5 Slash Commands** = Ceremonias Agile automatizadas
- **3 Skills** = Procesos y metodologías consistentes
- **4 Output Styles** = Modos de trabajo adaptables
- **5 Hooks** = Automatizaciones y políticas

### Sistema de Persistencia
- **CLAUDE.md Files** = Estado del sprint y backlog
- **GitHub Integration** = Source of truth compartido
- **Auto-Sync Hooks** = Carga automática en cada sesión
- **Slash Commands** = Gestión de estado bidireccional
- **Optional MCP** = Integración con tools existentes

### El Resultado
Un sistema completo que:
- ✅ Enforza best practices automáticamente
- ✅ Automatiza ceremonias Agile
- ✅ Proporciona expertise especializada on-demand
- ✅ **Mantiene contexto persistente entre sesiones**
- ✅ Sincroniza con herramientas existentes del equipo
- ✅ Escala de solo-dev a equipos grandes

## 12. Empaquetado como Plugin de Claude Code

### ¿Por qué un Plugin?

**Ventajas de distribuir como plugin**:

✅ **Instalación One-Click**: `claude install agile-team-plugin`
✅ **Versionado**: Control de versiones del plugin completo
✅ **Distribución**: Compartir en marketplace público o privado
✅ **Actualizaciones**: `claude update agile-team-plugin`
✅ **Portabilidad**: Funciona en cualquier proyecto sin config manual
✅ **Team Onboarding**: Nuevo miembro instala y listo

### Estructura del Plugin

```
agile-team-plugin/
├── plugin.json                 # Manifest del plugin
├── README.md                   # Documentación
├── agents/                     # Subagents
│   ├── product-owner.md
│   ├── tech-lead.md
│   ├── code-reviewer.md
│   ├── qa-tester.md
│   ├── devops.md
│   └── security.md
├── commands/                   # Slash commands
│   ├── sprint-planning.md
│   ├── daily-standup.md
│   ├── code-review.md
│   ├── retrospective.md
│   ├── deploy.md
│   ├── update-sprint.md
│   ├── sync-sprint.md
│   ├── gh-sprint.md
│   └── gh-move.md
├── skills/                     # Skills
│   ├── tdd-workflow/
│   │   └── SKILL.md
│   ├── git-flow/
│   │   └── SKILL.md
│   └── api-design/
│       └── SKILL.md
├── hooks/                      # Hooks configuration & scripts
│   ├── hooks.json              # Hook definitions
│   ├── pre-write-check.sh
│   ├── bash-validator.sh
│   ├── auto-format.sh
│   ├── context-loader.sh
│   ├── quality-gate.sh
│   └── daily-context.sh
├── scripts/                    # Helper scripts
│   ├── sync-sprint.sh
│   ├── sprint-status.sh
│   └── setup-github-labels.sh
└── templates/                  # Templates for users
    ├── SPRINT-CURRENT.md.template
    ├── BACKLOG.md.template
    └── CLAUDE.md.template
```

### Manifest File: `plugin.json`

```json
{
  "name": "agile-team",
  "displayName": "Agile Team Simulation",
  "version": "1.0.0",
  "description": "Transform Claude Code into a complete Agile development team with Product Owner, Tech Lead, QA, DevOps, Security, and Code Reviewer agents. Includes sprint planning, daily standups, code reviews, and automated workflows.",
  "author": "Your Name <your@email.com>",
  "license": "MIT",
  "repository": "https://github.com/yourusername/claude-agile-team-plugin",
  "keywords": [
    "agile",
    "scrum",
    "team",
    "sprint",
    "code-review",
    "tdd",
    "devops"
  ],
  "claude": {
    "minVersion": "1.0.0"
  },
  "components": {
    "agents": "agents",
    "commands": "commands",
    "skills": "skills",
    "hooks": "hooks/hooks.json"
  },
  "configuration": {
    "sprintDuration": {
      "type": "number",
      "default": 14,
      "description": "Sprint duration in days"
    },
    "githubIntegration": {
      "type": "boolean",
      "default": true,
      "description": "Enable GitHub Issues integration"
    },
    "autoSync": {
      "type": "boolean",
      "default": true,
      "description": "Auto-sync sprint state on session start"
    }
  },
  "scripts": {
    "postinstall": "node scripts/setup.js"
  }
}
```

### Hooks Configuration: `hooks/hooks.json`

```json
{
  "description": "Agile Team automation hooks",
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Write|Edit",
        "hooks": [
          {
            "type": "command",
            "command": "${CLAUDE_PLUGIN_ROOT}/hooks/pre-write-check.sh",
            "timeout": 10
          }
        ]
      },
      {
        "matcher": "Bash",
        "hooks": [
          {
            "type": "command",
            "command": "${CLAUDE_PLUGIN_ROOT}/hooks/bash-validator.sh"
          }
        ]
      }
    ],
    "PostToolUse": [
      {
        "matcher": "Write|Edit",
        "hooks": [
          {
            "type": "command",
            "command": "${CLAUDE_PLUGIN_ROOT}/hooks/auto-format.sh"
          }
        ]
      }
    ],
    "UserPromptSubmit": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "${CLAUDE_PLUGIN_ROOT}/hooks/context-loader.sh"
          }
        ]
      }
    ],
    "Stop": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "${CLAUDE_PLUGIN_ROOT}/hooks/quality-gate.sh"
          }
        ]
      }
    ],
    "SessionStart": [
      {
        "matcher": "startup",
        "hooks": [
          {
            "type": "command",
            "command": "${CLAUDE_PLUGIN_ROOT}/hooks/daily-context.sh"
          }
        ]
      }
    ]
  }
}
```

**IMPORTANTE**: Nota el uso de `${CLAUDE_PLUGIN_ROOT}` en lugar de `$CLAUDE_PROJECT_DIR` - esto hace que los scripts del plugin sean portables.

### Post-Install Script: `scripts/setup.js`

```javascript
#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🚀 Setting up Agile Team Plugin...\n');

// Get project root (where plugin was installed)
const projectRoot = process.env.CLAUDE_PROJECT_DIR || process.cwd();
const pluginRoot = process.env.CLAUDE_PLUGIN_ROOT;

// Create .claude directory if it doesn't exist
const claudeDir = path.join(projectRoot, '.claude');
if (!fs.existsSync(claudeDir)) {
  fs.mkdirSync(claudeDir, { recursive: true });
  console.log('✅ Created .claude directory');
}

// Copy templates if they don't exist
const templates = [
  { src: 'SPRINT-CURRENT.md.template', dest: 'SPRINT-CURRENT.md' },
  { src: 'BACKLOG.md.template', dest: 'BACKLOG.md' },
  { src: 'CLAUDE.md.template', dest: '../CLAUDE.md' }
];

templates.forEach(({ src, dest }) => {
  const srcPath = path.join(pluginRoot, 'templates', src);
  const destPath = path.join(claudeDir, dest);

  if (!fs.existsSync(destPath)) {
    fs.copyFileSync(srcPath, destPath);
    console.log(`✅ Created ${dest}`);
  } else {
    console.log(`⏭️  ${dest} already exists, skipping`);
  }
});

// Create sprints directory
const sprintsDir = path.join(claudeDir, 'sprints');
if (!fs.existsSync(sprintsDir)) {
  fs.mkdirSync(sprintsDir, { recursive: true });
  console.log('✅ Created sprints/ directory');
}

// Create scripts directory
const scriptsDir = path.join(claudeDir, 'scripts');
if (!fs.existsSync(scriptsDir)) {
  fs.mkdirSync(scriptsDir, { recursive: true });

  // Copy helper scripts
  const scripts = ['sync-sprint.sh', 'sprint-status.sh', 'setup-github-labels.sh'];
  scripts.forEach(script => {
    const srcPath = path.join(pluginRoot, 'scripts', script);
    const destPath = path.join(scriptsDir, script);
    fs.copyFileSync(srcPath, destPath);
    fs.chmodSync(destPath, 0o755); // Make executable
  });
  console.log('✅ Installed helper scripts');
}

console.log('\n🎉 Agile Team Plugin installed successfully!\n');
console.log('Next steps:');
console.log('1. Edit .claude/SPRINT-CURRENT.md to set your current sprint');
console.log('2. Edit .claude/BACKLOG.md to add your backlog items');
console.log('3. Run `claude /agents` to see available team members');
console.log('4. Run `claude /sprint-planning 1` to start your first sprint');
console.log('\nDocumentation: https://github.com/yourusername/claude-agile-team-plugin\n');
```

### README.md del Plugin

````markdown
# Agile Team Plugin for Claude Code

Transform Claude Code into a complete Agile development team with specialized roles, automated workflows, and sprint management.

## Features

### 🤖 Team Members (Subagents)
- **Product Owner**: Requirements, prioritization, acceptance criteria
- **Tech Lead**: Architecture, technical decisions, design patterns
- **Code Reviewer**: Quality, security, performance reviews
- **QA/Tester**: Test strategy, test creation, quality gates
- **DevOps**: Deployment, CI/CD, infrastructure
- **Security**: Security audits, vulnerability scanning

### ⚡ Agile Ceremonies (Slash Commands)
- `/sprint-planning [number]` - Plan your sprint
- `/daily-standup` - Generate daily standup report
- `/code-review [branch]` - Comprehensive code review
- `/retrospective [number]` - Sprint retrospective
- `/deploy [env]` - Deploy with safety checks
- `/update-sprint [story-id] [status]` - Update sprint status
- `/sync-sprint` - Sync with GitHub Issues

### 🎯 Development Processes (Skills)
- **TDD Workflow**: Red-Green-Refactor cycle enforcement
- **Git Flow**: Branching strategy and commit conventions
- **API Design**: RESTful API standards and best practices

### 🔗 Automation (Hooks)
- **Pre-write checks**: Protect sensitive files
- **Bash validation**: Prevent dangerous commands
- **Auto-formatting**: Format code on save
- **Quality gates**: Verify before completion
- **Context loading**: Auto-load sprint state

### 💾 State Persistence
- Sprint tracking in `.claude/SPRINT-CURRENT.md`
- Backlog management in `.claude/BACKLOG.md`
- GitHub Issues integration
- Auto-sync on session start

## Installation

```bash
claude install agile-team
```

Or install from GitHub:

```bash
git clone https://github.com/yourusername/claude-agile-team-plugin
cd claude-agile-team-plugin
claude install .
```

## Quick Start

### 1. Set Up Your First Sprint

Edit `.claude/SPRINT-CURRENT.md`:

```markdown
# Sprint 1 (2025-01-15 to 2025-01-29)

## Sprint Goal
Set up project foundation and authentication

## Active Stories

### 📋 TODO
- [ ] **[SETUP-001]** Project scaffolding (3 points)
- [ ] **[AUTH-001]** User registration (5 points)
- [ ] **[AUTH-002]** User login (3 points)
```

### 2. Add Backlog Items

Edit `.claude/BACKLOG.md`:

```markdown
# Product Backlog

## High Priority
- **[AUTH-003]** Password reset (5 points)
- **[PROFILE-001]** User profile page (8 points)
```

### 3. Start Working

```bash
claude

> /sprint-planning 1
# Review and plan sprint

> /daily-standup
# See what's on today's plate

> Use the tech-lead subagent to design the user registration architecture
# Get architectural guidance

> Implement AUTH-001 following TDD workflow
# Build the feature with TDD

> /code-review feature/user-registration
# Get comprehensive code review

> /deploy staging
# Deploy with safety checks
```

## Configuration

Plugin settings in `plugin.json` can be overridden in project settings:

```json
{
  "plugins": {
    "agile-team": {
      "sprintDuration": 14,
      "githubIntegration": true,
      "autoSync": true
    }
  }
}
```

## GitHub Integration

### Setup Labels

```bash
.claude/scripts/setup-github-labels.sh
```

Creates labels:
- `sprint-1`, `sprint-2`, etc.
- `priority:high`, `priority:medium`, `priority:low`
- `type:feature`, `type:bug`, `type:security`
- `size:S`, `size:M`, `size:L`, `size:XL`

### Auto-Sync

On session start, the plugin automatically:
1. Fetches current sprint issues from GitHub
2. Updates `.claude/SPRINT-CURRENT.md`
3. Loads context into Claude

## Available Commands

### Sprint Management
```bash
/sprint-planning [sprint-number]    # Plan new sprint
/daily-standup                      # Daily status report
/update-sprint [story-id] [status]  # Update story status
/sync-sprint                        # Sync GitHub ↔ local
/retrospective [sprint-number]      # Sprint retrospective
```

### Development
```bash
/code-review [branch-name]          # Comprehensive review
/deploy [environment]               # Deploy with checks
```

### GitHub Integration
```bash
/gh-sprint                          # Show sprint from GitHub
/gh-move [issue-number] [column]    # Move GitHub issue
```

## Team Members Usage

### Automatic Delegation
```bash
> Review my recent code changes
# → Automatically uses code-reviewer subagent

> Create comprehensive tests for the auth system
# → Automatically uses qa-tester subagent
```

### Explicit Invocation
```bash
> Use the tech-lead subagent to evaluate database options
> Use the security subagent to audit the API
> Use the devops subagent to plan the deployment strategy
```

## Examples

### Starting a Feature
```bash
claude

> /daily-standup
# Check today's priorities

> Use the product-owner subagent to define acceptance criteria for AUTH-001

> Use the tech-lead subagent to design the architecture

> Implement AUTH-001 following TDD workflow
# TDD skill automatically enforces red-green-refactor

> /code-review feature/user-registration
# Code reviewer provides feedback

> /deploy staging
# DevOps agent handles deployment

> /update-sprint AUTH-001 done
```

### Sprint Workflow
```bash
# Monday - Sprint Planning
> /sprint-planning 2

# Tuesday-Friday - Daily Work
> /daily-standup
> Implement features...
> /code-review branch-name

# Friday - Retrospective
> /retrospective 2
```

## Troubleshooting

### Hooks Not Running
```bash
# Check hook permissions
chmod +x ${CLAUDE_PLUGIN_ROOT}/hooks/*.sh
```

### GitHub Sync Not Working
```bash
# Ensure gh CLI is installed and authenticated
gh auth status

# Manual sync
.claude/scripts/sync-sprint.sh
```

### Agents Not Appearing
```bash
# List all agents
claude /agents

# Verify plugin is enabled
claude plugins list
```

## Contributing

Contributions welcome! See [CONTRIBUTING.md](CONTRIBUTING.md)

## License

MIT License - see [LICENSE](LICENSE)

## Support

- 📖 [Documentation](https://github.com/yourusername/claude-agile-team-plugin/wiki)
- 🐛 [Issues](https://github.com/yourusername/claude-agile-team-plugin/issues)
- 💬 [Discussions](https://github.com/yourusername/claude-agile-team-plugin/discussions)
````

### Publicación del Plugin

#### Opción 1: Plugin Marketplace Público

```bash
# 1. Crear repositorio en GitHub
git init
git add .
git commit -m "Initial commit: Agile Team Plugin v1.0.0"
git remote add origin https://github.com/yourusername/claude-agile-team-plugin
git push -u origin main

# 2. Crear release
git tag v1.0.0
git push --tags

# 3. Publicar en marketplace (si existe)
claude publish agile-team
```

#### Opción 2: Marketplace Privado (Empresa)

```bash
# 1. Crear marketplace privado
mkdir -p ~/my-company-plugins
cat > ~/my-company-plugins/marketplace.json <<EOF
{
  "name": "My Company Plugins",
  "plugins": [
    {
      "name": "agile-team",
      "repository": "git@github.com:mycompany/claude-agile-team-plugin.git",
      "version": "1.0.0"
    }
  ]
}
EOF

# 2. Configurar Claude para usar el marketplace
cat > ~/.claude/settings.json <<EOF
{
  "marketplaces": [
    "~/my-company-plugins/marketplace.json"
  ]
}
EOF

# 3. Instalar desde marketplace privado
claude install agile-team --marketplace my-company
```

#### Opción 3: Distribución Directa

```bash
# Compartir el directorio del plugin directamente
cd agile-team-plugin
tar -czf agile-team-plugin-v1.0.0.tar.gz .

# Los usuarios instalan:
wget https://releases.yourcompany.com/agile-team-plugin-v1.0.0.tar.gz
mkdir -p ~/.claude/plugins/agile-team
tar -xzf agile-team-plugin-v1.0.0.tar.gz -C ~/.claude/plugins/agile-team
claude plugins enable agile-team
```

### Actualización del Plugin

```bash
# Para los usuarios
claude update agile-team

# O manual
cd ~/.claude/plugins/agile-team
git pull
```

### Ventajas del Approach de Plugin vs Manual

| Aspecto | Plugin | Setup Manual |
|---------|--------|--------------|
| **Instalación** | `claude install agile-team` | Copiar 50+ archivos manualmente |
| **Actualizaciones** | `claude update agile-team` | Re-copiar archivos manualmente |
| **Onboarding** | 1 comando | 30+ minutos de setup |
| **Versionado** | Automático | Manual |
| **Distribución** | Marketplace | Email/repo sharing |
| **Documentación** | Centralizada | Dispersa |
| **Portabilidad** | Funciona en cualquier proyecto | Re-setup por proyecto |

### Configuración Híbrida: Plugin + Project Overrides

El plugin proporciona los defaults, pero proyectos pueden override:

**Plugin** (base): `~/.claude/plugins/agile-team/agents/code-reviewer.md`

**Project override**: `.claude/agents/code-reviewer.md` (project-specific rules)

Claude da prioridad: Project > Plugin > Built-in

### Conclusión: Plugin es la Mejor Opción

✅ **Distribución**: Un comando para instalar todo
✅ **Mantenimiento**: Actualizaciones centralizadas
✅ **Onboarding**: Team members install & go
✅ **Portabilidad**: Funciona en todos los proyectos
✅ **Versionado**: Git tags, releases, changelog
✅ **Community**: Otros pueden contribuir
✅ **Profesional**: Marketplace presence
