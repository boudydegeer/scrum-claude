# Release Pipeline Flow

End-to-end release pipeline from code freeze to production deployment with human approval checkpoints.

## Overview

This flow orchestrates the full release process:
- Pre-flight validation
- Testing and quality checks
- Staged deployments
- Human approval gates
- Post-release documentation

## Pipeline Diagram

```
┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│  Pre-flight │ →  │    Test     │ →  │    Build    │
│   Checks    │    │   Suite     │    │  Artifacts  │
└─────────────┘    └─────────────┘    └─────────────┘
                          │
                          ▼
                   ┌─────────────┐
                   │   Quality   │
                   │    Gate     │
                   └─────────────┘
                          │
              ┌───────────┴───────────┐
              ▼                       ▼
         ┌────────┐              ┌────────┐
         │  PASS  │              │  FAIL  │
         └────────┘              └────────┘
              │                       │
              ▼                       ▼
       ┌─────────────┐          ┌─────────────┐
       │   Deploy    │          │    Stop     │
       │   Staging   │          │   & Fix     │
       └─────────────┘          └─────────────┘
              │
              ▼
       ┌─────────────┐
       │   Smoke     │
       │   Tests     │
       └─────────────┘
              │
              ▼
       ┌─────────────────────────────────────┐
       │  🛑 CHECKPOINT: Production Approval  │
       └─────────────────────────────────────┘
              │
       ┌──────┴──────┐
       ▼             ▼
   ┌────────┐   ┌────────┐
   │APPROVED│   │REJECTED│
   └────────┘   └────────┘
       │             │
       ▼             ▼
┌─────────────┐  ┌────────┐
│   Deploy    │  │  Stop  │
│ Production  │  └────────┘
└─────────────┘
       │
       ▼
┌─────────────┐
│   Smoke     │
│   Tests     │
└─────────────┘
       │
       ▼
┌─────────────┐
│  Release    │
│   Notes     │
└─────────────┘
       │
       ▼
┌─────────────┐
│  Git Tag    │
│  & Release  │
└─────────────┘
       │
       ▼
    ✅ DONE
```

## Stage Details

### 1. Pre-flight Checks

**Validations:**
- On correct branch (main/master)
- Working directory clean
- All PRs merged
- No open blockers with "release-blocker" label
- CI/CD passing

**Commands:**
```bash
git status --porcelain  # Should be empty
gh pr list --state open --base main  # Should be empty
gh issue list --label "release-blocker"  # Should be empty
```

### 2. Test Suite

**Use run-tests skill:**
- Unit tests
- Integration tests
- E2E tests (if available)
- Coverage check

**Pass criteria:** All tests pass, coverage >= threshold

### 3. Build Artifacts

**Language-specific:**
```bash
# Node.js
npm run build

# Python
python setup.py build

# Go
go build ./...
```

**Verify:** Build completes without errors

### 4. Quality Gate

**Use quality-gate skill:**
- Tests (from step 2)
- Linting
- Type checking
- Security scan

**Pass criteria:** All checks pass

### 5. Deploy Staging

**Deployment steps:**
1. Set environment to staging
2. Run deployment script
3. Wait for health check
4. Verify deployment

**Rollback:** If fails, stop pipeline

### 6. Smoke Tests

**Verify core functionality:**
```
- Health endpoint: GET /health → 200
- Auth flow: Login/logout works
- Core features: Basic operations succeed
```

### 7. Production Approval

**Use approval-request skill (type: deploy):**

```
🛑 CHECKPOINT: Production Deployment

Summary:
  Version: vX.Y.Z
  Changes: X commits
  Tests: All passing
  Staging: Verified

Staging URL: https://staging.example.com

Rollback Plan:
  git revert to vX.Y.Z-1
  OR: kubectl rollout undo

Options:
  [A] Approve - Deploy to production
  [R] Reject - Cancel release
  [I] Inspect - Review changes in detail
```

### 8. Deploy Production

Same as staging but to production environment.

**Post-deploy verification:**
- Health check
- Smoke tests
- Monitor error rates (if available)

### 9. Release Notes

**Use release-notes skill:**
- Parse commits since last tag
- Generate changelog
- Create release description

### 10. Git Tag & GitHub Release

```bash
# Create tag
git tag -a vX.Y.Z -m "Release vX.Y.Z"
git push origin vX.Y.Z

# Create GitHub release
gh release create vX.Y.Z --notes-file RELEASE_NOTES.md
```

## Rollback Procedures

### Immediate Rollback (< 1 hour)
```bash
# Kubernetes
kubectl rollout undo deployment/app

# Traditional
git revert HEAD
git push
# Redeploy
```

### Delayed Rollback
```bash
# Revert to specific version
git checkout vX.Y.Z-1
# Redeploy via pipeline
```

## Configuration

In `.scrum-claude.json`:
```json
{
  "release": {
    "branches": ["main", "master"],
    "environments": {
      "staging": {
        "url": "https://staging.example.com",
        "deployCommand": "npm run deploy:staging"
      },
      "production": {
        "url": "https://example.com",
        "deployCommand": "npm run deploy:prod",
        "requiresApproval": true
      }
    },
    "smokeTests": {
      "healthEndpoint": "/health",
      "timeout": 30
    }
  }
}
```

## Metrics Collected

- Release duration (start to finish)
- Time in each stage
- Approval wait time
- Rollback count
- Release frequency
