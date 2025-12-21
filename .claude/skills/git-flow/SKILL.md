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
