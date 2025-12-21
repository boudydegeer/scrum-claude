---
allowed-tools: Read, Write, Bash(git:*), Bash(gh:*), Bash(npm:*)
description: Execute release pipeline with tests, build, deploy, and approval checkpoints
argument-hint: [--version X.Y.Z] [--dry-run]
---

# Release Pipeline

## Overview

Execute the full release pipeline:
1. Validate branch is ready
2. Run full test suite
3. Build artifacts
4. Deploy to staging
5. Run smoke tests
6. **CHECKPOINT: Approve production deploy**
7. Deploy to production
8. Generate release notes
9. Create Git tag and GitHub release

## Prerequisites
!`cat .scrum-claude.json 2>/dev/null || echo "ERROR: Run /agile:setup first"`

## Options

| Option | Description |
|--------|-------------|
| `--version X.Y.Z` | Specify version (default: auto-increment) |
| `--dry-run` | Simulate without actual deploy |
| `--skip-staging` | Skip staging deploy (not recommended) |
| `--hotfix` | Hotfix mode: minimal checks |

## Process

### Step 1: Pre-flight Checks
```
✈️ Pre-flight checks...

□ Branch is main/master
□ Working directory clean
□ All PRs merged
□ No open blockers
```

### Step 2: Version Determination
```
Current version: X.Y.Z
Last release: vX.Y.Z

Detecting changes...
  - feat: 3 commits → MINOR bump
  - fix: 5 commits → PATCH bump

Suggested version: X.Y+1.0

[A]ccept  [M]odify  [C]ancel: _
```

### Step 3: Test Suite
```
🧪 Running full test suite...

Unit tests:      ✅ 145/145 passed
Integration:     ✅ 23/23 passed
E2E:             ✅ 12/12 passed
Coverage:        ✅ 87% (threshold: configured in qualityGates.minCoverage)

All tests passed.
```

### Step 4: Build
```
🔨 Building release artifacts...

npm run build
✅ Build successful

Artifacts:
  - dist/bundle.js (245 KB)
  - dist/bundle.css (12 KB)
```

### Step 5: Staging Deploy
```
🚀 Deploying to staging...

Environment: staging
URL: https://staging.example.com

✅ Deployed successfully
```

### Step 6: Smoke Tests
```
🔥 Running smoke tests on staging...

Health check:    ✅ 200 OK
Login flow:      ✅ Pass
Core features:   ✅ Pass

All smoke tests passed.
```

### Step 7: Production Approval
```
🛑 CHECKPOINT: Production Deployment

Version: vX.Y.Z
Changes: 8 commits (3 features, 5 fixes)
Staging URL: https://staging.example.com
Rollback plan: git revert to vX.Y.Z-1

[A]pprove  [R]eject  [I]nspect changes: _
```

### Step 8: Production Deploy
```
🚀 Deploying to production...

Environment: production
URL: https://example.com

✅ Deployed successfully
```

### Step 9: Post-Deploy
```
📝 Generating release notes...
🏷️ Creating tag vX.Y.Z...
📦 Creating GitHub release...

✅ Release vX.Y.Z complete!

Release URL: https://github.com/boudydegeer/scrum-claude/releases/tag/vX.Y.Z
```

## Rollback

If issues detected post-deploy:
```bash
/agile:rollback --to vX.Y.Z-1
```

## Dry Run Mode

With `--dry-run`:
- All checks run normally
- No actual deployments
- Shows what would happen
