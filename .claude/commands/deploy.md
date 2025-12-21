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
