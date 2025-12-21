# Deploy Flow

## Overview
Deploy Flow manages the process of releasing code to production (or staging) environments. It includes pre-deployment checks, the actual deployment, verification, and rollback procedures if issues arise. DevOps agent leads this process with safety gates at each step.

## Trigger
- User runs `/deploy [environment]`
- User says "deploy to production" or "deploy to staging"
- CI/CD pipeline signals ready for deployment
- All tasks in sprint marked as "Done" and merged

## Agents Involved
- **Claude** (coordinator) - Oversees deployment process
- **DevOps** - Leads deployment, executes steps
- **QA Tester** - Performs smoke tests post-deploy
- **Security** - Verifies security compliance pre-deploy
- **Tech Lead** - Available for technical decisions

## Skills Used
- `comment-issue` - To document deployment status
- `move-issue` - To update deployment task status

## Prerequisites
- Code merged to deployment branch (main/release)
- All CI checks passing
- Required approvals obtained
- Deployment credentials configured

## Process

### Step 1: Initiate Deployment
Claude announces: "Starting deployment to [environment]."

DevOps confirms target:
- staging
- production

### Step 2: Pre-Deployment Checklist

#### 2.1 Code Verification
```bash
# Verify branch is up to date
git fetch origin
git status

# Check CI status
gh run list --branch main --limit 5
```

Verify:
- [ ] All CI checks passing
- [ ] No pending PRs that should be included
- [ ] Correct branch/tag selected

#### 2.2 Security Scan
Security agent verifies:
- [ ] No known vulnerabilities in dependencies
- [ ] Secrets are not exposed
- [ ] Security tests pass

```bash
# Run security scan
npm audit  # or equivalent
```

#### 2.3 Environment Readiness
DevOps checks:
- [ ] Target environment is healthy
- [ ] Database migrations prepared
- [ ] Environment variables updated
- [ ] Required services available

#### 2.4 Rollback Plan
DevOps documents:
- Current deployed version/commit
- Rollback procedure
- Estimated rollback time

### Step 3: User Confirmation
Claude asks: "Pre-deployment checks complete. Ready to deploy to [environment]. Proceed? (yes/no)"

If no: Stop deployment, document reason.

### Step 4: Execute Deployment

#### 4.1 Create Deployment Record
```bash
# Tag the release (if production)
git tag -a v[version] -m "Release [version]"
git push origin v[version]
```

#### 4.2 Run Deployment
DevOps executes deployment:
```bash
# Example deployment commands
./deploy.sh [environment]
# or
kubectl apply -f deployment.yaml
# or
gh workflow run deploy.yml -f environment=[env]
```

#### 4.3 Monitor Deployment
Watch for:
- Deployment progress
- Error messages
- Service health during transition

### Step 5: Post-Deployment Verification

#### 5.1 Health Checks
DevOps verifies:
- [ ] Application is responding
- [ ] Health endpoints return OK
- [ ] No error spikes in logs

```bash
# Check application health
curl -s https://[app-url]/health
```

#### 5.2 Smoke Tests
QA Tester runs critical path tests:
- [ ] Login works
- [ ] Core features functional
- [ ] No critical errors

QA: "Running smoke test suite..."

#### 5.3 Metrics Check
DevOps monitors:
- Error rates
- Response times
- Resource usage

### Step 6: Decision Point

#### 6.1 If Verification Passes
```
Claude: "Deployment successful. All checks passed."
```
Document success:
```
comment-issue #<deploy-task> "Deployed v[version] to [env]. All checks passed."
```

#### 6.2 If Issues Found
Initiate rollback decision:
1. Assess severity
2. If critical: Immediate rollback
3. If minor: Hotfix decision

### Step 7: Rollback Procedure (if needed)

#### 7.1 Initiate Rollback
DevOps announces: "Initiating rollback to previous version."

```bash
# Rollback commands
./rollback.sh [environment] [previous-version]
# or
kubectl rollout undo deployment/[app]
```

#### 7.2 Verify Rollback
- Confirm previous version is running
- Run smoke tests again
- Monitor for stability

#### 7.3 Document Incident
```
comment-issue #<deploy-task> "Rollback executed. Reason: [description]"
```
Create incident ticket for investigation.

### Step 8: Close Deployment
Claude summarizes:
- Deployment outcome (success/rollback)
- Version deployed
- Any issues encountered
- Next steps if applicable

## Deployment Environments

| Environment | Purpose | Approval Required |
|------------|---------|-------------------|
| staging | Testing | DevOps |
| production | Live | DevOps + User |

## Expected Outcome
- Code is deployed to target environment
- All verification checks pass
- Deployment is documented
- Rollback executed if issues arise
- Team is notified of outcome

## Example Session

```
User: "/deploy production"

Claude: "Starting deployment to production."

DevOps: "Running pre-deployment checklist..."

DevOps: "Code Verification:
         [x] CI checks passing
         [x] No pending PRs
         [x] Branch: main (commit abc123)"

Security: "Security scan:
           [x] No critical vulnerabilities
           [x] Secrets verified
           [x] Security tests pass"

DevOps: "Environment Readiness:
         [x] Production environment healthy
         [x] Database migration prepared
         [x] Environment vars set

         Rollback Plan:
         - Current version: v1.2.0 (commit xyz789)
         - Rollback command: ./rollback.sh prod v1.2.0
         - Estimated time: 5 minutes"

Claude: "Pre-deployment checks complete.
         Ready to deploy v1.3.0 to production.
         Proceed? (yes/no)"

User: "yes"

DevOps: "Executing deployment..."
DevOps: "Creating release tag v1.3.0..."
DevOps: "Running deployment script..."
DevOps: "Deployment in progress... (2/5 pods updated)"
DevOps: "Deployment in progress... (5/5 pods updated)"
DevOps: "Deployment complete."

DevOps: "Running health checks..."
DevOps: "[x] Health endpoint: OK
         [x] Response time: 120ms (normal)
         [x] No errors in logs"

QA: "Running smoke tests..."
QA: "[x] Login: Pass
     [x] Dashboard load: Pass
     [x] API endpoints: Pass
     [x] Core workflow: Pass

     All smoke tests passed."

DevOps: "Metrics check:
         - Error rate: 0.01% (normal)
         - P95 latency: 145ms (normal)
         - CPU: 45% (normal)"

Claude: "Deployment to production successful!

         Summary:
         - Version: v1.3.0
         - Environment: production
         - Status: Healthy
         - Smoke tests: Passed

         Deployment documented on task #55."
```
