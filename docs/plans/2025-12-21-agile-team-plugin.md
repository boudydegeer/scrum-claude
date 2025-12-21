# Agile Team Plugin Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Transform Claude Code into a complete Agile development team with specialized agents, ceremonies, and automated workflows.

**Architecture:** Plugin-based structure with 6 subagents (Product Owner, Tech Lead, Code Reviewer, QA/Tester, DevOps, Security), 5 slash commands for Agile ceremonies, 3 skills for methodologies, and 5 hooks for automation. All components are modular and follow Claude Code conventions.

**Tech Stack:** Bash scripting, JSON configuration, Markdown documentation, Node.js for setup scripts.

---

## Phase 1: Project Structure Setup

### Task 1: Create Base Directory Structure

**Files:**
- Create: `.claude/agents/` (directory)
- Create: `.claude/commands/` (directory)
- Create: `.claude/skills/` (directory)
- Create: `.claude/hooks/` (directory)
- Create: `scripts/` (directory)

**Step 1: Create all directories**

```bash
mkdir -p .claude/agents .claude/commands .claude/skills/tdd-workflow .claude/skills/git-flow .claude/skills/api-design .claude/hooks scripts
```

**Step 2: Verify directories exist**

Run: `ls -la .claude/`
Expected: agents, commands, skills, hooks directories listed

**Step 3: Commit**

```bash
git init && git add . && git commit -m "chore: initialize project structure"
```

---

## Phase 2: Subagents Implementation

### Task 2: Create Product Owner Agent

**Files:**
- Create: `.claude/agents/product-owner.md`

**Step 1: Create the agent file**

Create `.claude/agents/product-owner.md` with:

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

**Step 2: Verify file created**

Run: `cat .claude/agents/product-owner.md | head -5`
Expected: Shows frontmatter with name: product-owner

**Step 3: Commit**

```bash
git add .claude/agents/product-owner.md && git commit -m "feat(agents): add Product Owner agent"
```

---

### Task 3: Create Tech Lead Agent

**Files:**
- Create: `.claude/agents/tech-lead.md`

**Step 1: Create the agent file**

Create `.claude/agents/tech-lead.md` with:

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

**Step 2: Verify file created**

Run: `cat .claude/agents/tech-lead.md | head -5`
Expected: Shows frontmatter with name: tech-lead

**Step 3: Commit**

```bash
git add .claude/agents/tech-lead.md && git commit -m "feat(agents): add Tech Lead agent"
```

---

### Task 4: Create Code Reviewer Agent

**Files:**
- Create: `.claude/agents/code-reviewer.md`

**Step 1: Create the agent file**

Create `.claude/agents/code-reviewer.md` with:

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

**Step 2: Verify file created**

Run: `cat .claude/agents/code-reviewer.md | head -5`
Expected: Shows frontmatter with name: code-reviewer

**Step 3: Commit**

```bash
git add .claude/agents/code-reviewer.md && git commit -m "feat(agents): add Code Reviewer agent"
```

---

### Task 5: Create QA/Tester Agent

**Files:**
- Create: `.claude/agents/qa-tester.md`

**Step 1: Create the agent file**

Create `.claude/agents/qa-tester.md` with:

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

**Step 2: Verify file created**

Run: `cat .claude/agents/qa-tester.md | head -5`
Expected: Shows frontmatter with name: qa-tester

**Step 3: Commit**

```bash
git add .claude/agents/qa-tester.md && git commit -m "feat(agents): add QA/Tester agent"
```

---

### Task 6: Create DevOps Agent

**Files:**
- Create: `.claude/agents/devops.md`

**Step 1: Create the agent file**

Create `.claude/agents/devops.md` with:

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

**Step 2: Verify file created**

Run: `cat .claude/agents/devops.md | head -5`
Expected: Shows frontmatter with name: devops

**Step 3: Commit**

```bash
git add .claude/agents/devops.md && git commit -m "feat(agents): add DevOps agent"
```

---

### Task 7: Create Security Specialist Agent

**Files:**
- Create: `.claude/agents/security.md`

**Step 1: Create the agent file**

Create `.claude/agents/security.md` with:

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

**Step 2: Verify file created**

Run: `cat .claude/agents/security.md | head -5`
Expected: Shows frontmatter with name: security

**Step 3: Commit**

```bash
git add .claude/agents/security.md && git commit -m "feat(agents): add Security Specialist agent"
```

---

## Phase 3: Slash Commands (Agile Ceremonies)

### Task 8: Create Sprint Planning Command

**Files:**
- Create: `.claude/commands/sprint-planning.md`

**Step 1: Create the command file**

Create `.claude/commands/sprint-planning.md` with:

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

**Step 2: Verify file created**

Run: `cat .claude/commands/sprint-planning.md | head -5`
Expected: Shows frontmatter with allowed-tools

**Step 3: Commit**

```bash
git add .claude/commands/sprint-planning.md && git commit -m "feat(commands): add sprint-planning ceremony"
```

---

### Task 9: Create Daily Standup Command

**Files:**
- Create: `.claude/commands/daily-standup.md`

**Step 1: Create the command file**

Create `.claude/commands/daily-standup.md` with:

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

**Step 2: Verify file created**

Run: `cat .claude/commands/daily-standup.md | head -5`
Expected: Shows frontmatter with allowed-tools

**Step 3: Commit**

```bash
git add .claude/commands/daily-standup.md && git commit -m "feat(commands): add daily-standup ceremony"
```

---

### Task 10: Create Code Review Command

**Files:**
- Create: `.claude/commands/code-review.md`

**Step 1: Create the command file**

Create `.claude/commands/code-review.md` with:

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

**Step 2: Verify file created**

Run: `cat .claude/commands/code-review.md | head -5`
Expected: Shows frontmatter with allowed-tools

**Step 3: Commit**

```bash
git add .claude/commands/code-review.md && git commit -m "feat(commands): add code-review ceremony"
```

---

### Task 11: Create Retrospective Command

**Files:**
- Create: `.claude/commands/retrospective.md`

**Step 1: Create the command file**

Create `.claude/commands/retrospective.md` with:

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

### What Went Well :tada:
- Analyze positive outcomes
- Successful deliveries
- Team achievements

### What Didn't Go Well :disappointed:
- Missed deadlines
- Bugs introduced
- Technical debt accumulated

### Action Items :dart:
- Concrete improvements
- Process changes
- Tool adoption

### Insights
- Velocity trend
- Code quality metrics
- Test coverage changes
```

**Step 2: Verify file created**

Run: `cat .claude/commands/retrospective.md | head -5`
Expected: Shows frontmatter with allowed-tools

**Step 3: Commit**

```bash
git add .claude/commands/retrospective.md && git commit -m "feat(commands): add retrospective ceremony"
```

---

### Task 12: Create Deploy Command

**Files:**
- Create: `.claude/commands/deploy.md`

**Step 1: Create the command file**

Create `.claude/commands/deploy.md` with:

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

**Step 2: Verify file created**

Run: `cat .claude/commands/deploy.md | head -5`
Expected: Shows frontmatter with allowed-tools

**Step 3: Commit**

```bash
git add .claude/commands/deploy.md && git commit -m "feat(commands): add deploy ceremony"
```

---

## Phase 4: Skills Implementation

### Task 13: Create TDD Workflow Skill

**Files:**
- Create: `.claude/skills/tdd-workflow/SKILL.md`

**Step 1: Create the skill file**

Create `.claude/skills/tdd-workflow/SKILL.md` with:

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
1. Understand the requirement
2. Write the smallest possible test
3. Run it - it MUST fail
4. Failure confirms test is working

### 2. GREEN - Make it Pass
1. Write MINIMAL code to pass the test
2. No premature optimization
3. No extra features
4. Just make the test green

### 3. REFACTOR - Clean Up
1. Test is passing - safe to refactor
2. Improve code quality
3. Remove duplication
4. Better naming
5. Run tests frequently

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

**Step 2: Verify file created**

Run: `cat .claude/skills/tdd-workflow/SKILL.md | head -5`
Expected: Shows frontmatter with name: TDD Workflow

**Step 3: Commit**

```bash
git add .claude/skills/tdd-workflow/SKILL.md && git commit -m "feat(skills): add TDD Workflow skill"
```

---

### Task 14: Create Git Flow Strategy Skill

**Files:**
- Create: `.claude/skills/git-flow/SKILL.md`

**Step 1: Create the skill file**

Create `.claude/skills/git-flow/SKILL.md` with:

```markdown
---
name: Git Flow Strategy
description: Branching strategy and commit conventions for the team. Use when creating branches, making commits, or managing releases.
---

# Git Flow Strategy

## Branch Structure

main (production)
  |
  +-- develop (integration)
       +-- feature/user-auth
       +-- feature/payment-integration
       +-- bugfix/login-error
       +-- hotfix/security-patch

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
- Naming: feature/short-description

### 4. bugfix/*
- Bug fixes
- Branch from: develop
- Merge to: develop
- Naming: bugfix/issue-description

### 5. hotfix/*
- Critical production fixes
- Branch from: main
- Merge to: main AND develop
- Naming: hotfix/critical-issue

### 6. release/*
- Release preparation
- Branch from: develop
- Merge to: main and develop
- Naming: release/version

## Commit Conventions

### Format
<type>(<scope>): <subject>

### Types
- **feat**: New feature
- **fix**: Bug fix
- **docs**: Documentation only
- **style**: Code style (formatting)
- **refactor**: Code change that neither fixes a bug nor adds a feature
- **perf**: Performance improvement
- **test**: Adding or updating tests
- **chore**: Build process, dependencies, tooling
```

**Step 2: Verify file created**

Run: `cat .claude/skills/git-flow/SKILL.md | head -5`
Expected: Shows frontmatter with name: Git Flow Strategy

**Step 3: Commit**

```bash
git add .claude/skills/git-flow/SKILL.md && git commit -m "feat(skills): add Git Flow Strategy skill"
```

---

### Task 15: Create API Design Standards Skill

**Files:**
- Create: `.claude/skills/api-design/SKILL.md`

**Step 1: Create the skill file**

Create `.claude/skills/api-design/SKILL.md` with:

```markdown
---
name: API Design Standards
description: RESTful API design guidelines and conventions. Use when designing or implementing API endpoints.
---

# API Design Standards

## REST Principles

### 1. Resource-Oriented URLs
GET    /api/users
GET    /api/users/123
POST   /api/users
PUT    /api/users/123
DELETE /api/users/123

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

## Pagination
GET /api/users?page=2&limit=20

## Filtering & Sorting
GET /api/users?status=active&role=admin&sort=-created_at,name

## Versioning
Option 1: URL - GET /api/v1/users
Option 2: Header - Accept: application/vnd.api.v1+json

## Authentication
Authorization: Bearer <jwt-token>

## Rate Limiting Headers
X-RateLimit-Limit: 1000
X-RateLimit-Remaining: 987
X-RateLimit-Reset: 1640995200
```

**Step 2: Verify file created**

Run: `cat .claude/skills/api-design/SKILL.md | head -5`
Expected: Shows frontmatter with name: API Design Standards

**Step 3: Commit**

```bash
git add .claude/skills/api-design/SKILL.md && git commit -m "feat(skills): add API Design Standards skill"
```

---

## Phase 5: Hooks Implementation

### Task 16: Create Pre-Write Check Hook

**Files:**
- Create: `.claude/hooks/pre-write-check.sh`

**Step 1: Create the hook script**

Create `.claude/hooks/pre-write-check.sh` with:

```bash
#!/usr/bin/env bash
set -euo pipefail

INPUT=$(cat)
FILE_PATH=$(echo "$INPUT" | jq -r '.tool_input.file_path // empty')

if [ -z "$FILE_PATH" ]; then
  exit 0
fi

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
    exit 2
  fi
done

exit 0
```

**Step 2: Make executable**

Run: `chmod +x .claude/hooks/pre-write-check.sh`

**Step 3: Verify**

Run: `ls -la .claude/hooks/pre-write-check.sh`
Expected: -rwxr-xr-x permissions

**Step 4: Commit**

```bash
git add .claude/hooks/pre-write-check.sh && git commit -m "feat(hooks): add pre-write file protection hook"
```

---

### Task 17: Create Bash Validator Hook

**Files:**
- Create: `.claude/hooks/bash-validator.sh`

**Step 1: Create the hook script**

Create `.claude/hooks/bash-validator.sh` with:

```bash
#!/usr/bin/env bash
set -euo pipefail

INPUT=$(cat)
COMMAND=$(echo "$INPUT" | jq -r '.tool_input.command // empty')

ISSUES=()

if echo "$COMMAND" | grep -qE '\bgrep\b' && ! echo "$COMMAND" | grep -q '|'; then
  ISSUES+=("Use 'rg' (ripgrep) instead of 'grep' for better performance")
fi

if echo "$COMMAND" | grep -qE '\bfind\s+.*-name\b'; then
  ISSUES+=("Use 'rg --files | rg pattern' instead of 'find -name' for better performance")
fi

if echo "$COMMAND" | grep -qE 'rm\s+-rf.*/(node_modules|dist|build)'; then
  ISSUES+=("DANGER: Avoid 'rm -rf' on important directories")
fi

if [ ${#ISSUES[@]} -gt 0 ]; then
  for issue in "${ISSUES[@]}"; do
    echo "• $issue" >&2
  done
  exit 2
fi

exit 0
```

**Step 2: Make executable**

Run: `chmod +x .claude/hooks/bash-validator.sh`

**Step 3: Commit**

```bash
git add .claude/hooks/bash-validator.sh && git commit -m "feat(hooks): add bash command validator hook"
```

---

### Task 18: Create Auto-Format Hook

**Files:**
- Create: `.claude/hooks/auto-format.sh`

**Step 1: Create the hook script**

Create `.claude/hooks/auto-format.sh` with:

```bash
#!/usr/bin/env bash
set -euo pipefail

INPUT=$(cat)
FILE_PATH=$(echo "$INPUT" | jq -r '.tool_input.file_path // empty')

if [ -z "$FILE_PATH" ]; then
  exit 0
fi

case "$FILE_PATH" in
  *.ts|*.tsx|*.js|*.jsx|*.json)
    if command -v prettier &> /dev/null; then
      prettier --write "$FILE_PATH" 2>&1
      echo "✓ Formatted with Prettier: $FILE_PATH"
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

**Step 2: Make executable**

Run: `chmod +x .claude/hooks/auto-format.sh`

**Step 3: Commit**

```bash
git add .claude/hooks/auto-format.sh && git commit -m "feat(hooks): add auto-format hook"
```

---

### Task 19: Create Daily Context Hook

**Files:**
- Create: `.claude/hooks/daily-context.sh`

**Step 1: Create the hook script**

Create `.claude/hooks/daily-context.sh` with:

```bash
#!/usr/bin/env bash
set -euo pipefail

RECENT_COMMITS=$(git log --since='24 hours ago' --oneline --all 2>/dev/null | head -20 || echo "N/A")
CURRENT_BRANCH=$(git branch --show-current 2>/dev/null || echo "N/A")
GIT_STATUS=$(git status --short 2>/dev/null || echo "N/A")
OPEN_ISSUES=$(command -v gh &> /dev/null && gh issue list --limit 5 2>/dev/null || echo "N/A")

cat <<EOF
{
  "hookSpecificOutput": {
    "hookEventName": "SessionStart",
    "additionalContext": "# Daily Context\n\n## Recent Commits\n$RECENT_COMMITS\n\n## Current Branch\n$CURRENT_BRANCH\n\n## Pending Work\n$GIT_STATUS\n\n## Open Issues\n$OPEN_ISSUES"
  }
}
EOF

exit 0
```

**Step 2: Make executable**

Run: `chmod +x .claude/hooks/daily-context.sh`

**Step 3: Commit**

```bash
git add .claude/hooks/daily-context.sh && git commit -m "feat(hooks): add daily context loader hook"
```

---

### Task 20: Create Quality Gate Hook

**Files:**
- Create: `.claude/hooks/quality-gate.sh`

**Step 1: Create the hook script**

Create `.claude/hooks/quality-gate.sh` with:

```bash
#!/usr/bin/env bash
set -euo pipefail

ISSUES=()

if ! git diff --quiet 2>/dev/null || ! git diff --cached --quiet 2>/dev/null; then
  ISSUES+=("You have uncommitted changes. Consider committing or stashing them.")
fi

CHANGED_FILES=$(git diff --name-only HEAD 2>/dev/null || echo "")
if [ -n "$CHANGED_FILES" ]; then
  TODO_COUNT=$(echo "$CHANGED_FILES" | xargs grep -l "TODO\|FIXME" 2>/dev/null | wc -l || echo "0")
  if [ "$TODO_COUNT" -gt 0 ]; then
    ISSUES+=("$TODO_COUNT file(s) contain TODO/FIXME comments.")
  fi
fi

if [ ${#ISSUES[@]} -gt 0 ]; then
  echo "⚠️  Quality Gate Issues:" >&2
  for issue in "${ISSUES[@]}"; do
    echo "  • $issue" >&2
  done
  cat <<EOF
{
  "decision": "block",
  "reason": "Quality gates not met. Please address the issues above."
}
EOF
  exit 0
fi

echo "✅ All quality gates passed"
exit 0
```

**Step 2: Make executable**

Run: `chmod +x .claude/hooks/quality-gate.sh`

**Step 3: Commit**

```bash
git add .claude/hooks/quality-gate.sh && git commit -m "feat(hooks): add quality gate hook"
```

---

### Task 21: Create Hooks Configuration

**Files:**
- Create: `.claude/settings.json`

**Step 1: Create the settings file**

Create `.claude/settings.json` with:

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
    "SessionStart": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "\"$CLAUDE_PROJECT_DIR\"/.claude/hooks/daily-context.sh"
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
    ]
  }
}
```

**Step 2: Verify JSON is valid**

Run: `cat .claude/settings.json | jq .`
Expected: Valid JSON output

**Step 3: Commit**

```bash
git add .claude/settings.json && git commit -m "feat(hooks): add hooks configuration"
```

---

## Phase 6: Plugin Distribution

### Task 22: Create Plugin Manifest

**Files:**
- Create: `plugin.json`

**Step 1: Create the manifest file**

Create `plugin.json` with:

```json
{
  "name": "agile-team",
  "displayName": "Agile Team Simulation",
  "version": "1.0.0",
  "description": "Transform Claude Code into a complete Agile development team with Product Owner, Tech Lead, QA, DevOps, Security, and Code Reviewer agents.",
  "author": "Your Name",
  "license": "MIT",
  "keywords": ["agile", "scrum", "team", "sprint", "code-review", "tdd", "devops"],
  "claude": {
    "minVersion": "1.0.0"
  },
  "components": {
    "agents": "agents",
    "commands": "commands",
    "skills": "skills",
    "hooks": "hooks/hooks.json"
  },
  "scripts": {
    "postinstall": "node scripts/setup.js"
  }
}
```

**Step 2: Verify JSON is valid**

Run: `cat plugin.json | jq .`
Expected: Valid JSON output

**Step 3: Commit**

```bash
git add plugin.json && git commit -m "feat(plugin): add plugin manifest"
```

---

### Task 23: Create Setup Script

**Files:**
- Create: `scripts/setup.js`

**Step 1: Create the setup script**

Create `scripts/setup.js` with:

```javascript
#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🚀 Setting up Agile Team Plugin...\n');

const projectRoot = process.env.CLAUDE_PROJECT_DIR || process.cwd();

const claudeDir = path.join(projectRoot, '.claude');
if (!fs.existsSync(claudeDir)) {
  fs.mkdirSync(claudeDir, { recursive: true });
  console.log('✅ Created .claude directory');
}

const sprintsDir = path.join(claudeDir, 'sprints');
if (!fs.existsSync(sprintsDir)) {
  fs.mkdirSync(sprintsDir, { recursive: true });
  console.log('✅ Created sprints/ directory');
}

console.log('\n🎉 Agile Team Plugin installed successfully!\n');
console.log('Available commands:');
console.log('  /sprint-planning [number] - Start sprint planning');
console.log('  /daily-standup            - Generate standup report');
console.log('  /code-review [branch]     - Review code changes');
console.log('  /retrospective [number]   - Sprint retrospective');
console.log('  /deploy [environment]     - Deploy with safety checks');
```

**Step 2: Make executable**

Run: `chmod +x scripts/setup.js`

**Step 3: Commit**

```bash
git add scripts/setup.js && git commit -m "feat(plugin): add setup script"
```

---

### Task 24: Create README

**Files:**
- Create: `README.md`

**Step 1: Create README**

Create `README.md` with:

```markdown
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
```

**Step 2: Commit**

```bash
git add README.md && git commit -m "docs: add README"
```

---

### Task 25: Final Verification

**Step 1: Verify all files exist**

Run: `find .claude -type f | sort`

Expected output:
```
.claude/agents/code-reviewer.md
.claude/agents/devops.md
.claude/agents/product-owner.md
.claude/agents/qa-tester.md
.claude/agents/security.md
.claude/agents/tech-lead.md
.claude/commands/code-review.md
.claude/commands/daily-standup.md
.claude/commands/deploy.md
.claude/commands/retrospective.md
.claude/commands/sprint-planning.md
.claude/hooks/auto-format.sh
.claude/hooks/bash-validator.sh
.claude/hooks/daily-context.sh
.claude/hooks/pre-write-check.sh
.claude/hooks/quality-gate.sh
.claude/settings.json
.claude/skills/api-design/SKILL.md
.claude/skills/git-flow/SKILL.md
.claude/skills/tdd-workflow/SKILL.md
```

**Step 2: Verify plugin files**

Run: `ls -la plugin.json scripts/setup.js README.md`
Expected: All 3 files exist

**Step 3: Final commit**

```bash
git add . && git commit -m "chore: complete agile team plugin v1.0.0"
```

---

## Summary

| Phase | Tasks | Files |
|-------|-------|-------|
| 1. Structure | 1 | 5 directories |
| 2. Subagents | 6 | 6 .md files |
| 3. Commands | 5 | 5 .md files |
| 4. Skills | 3 | 3 SKILL.md files |
| 5. Hooks | 6 | 5 .sh + 1 .json |
| 6. Plugin | 3 | plugin.json, setup.js, README.md |

**Total: 25 tasks, 23 files**
