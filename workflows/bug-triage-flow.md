# Bug Triage Flow

## Overview
Bug Triage is the process of analyzing reported bugs, determining their severity and priority, and assigning them to the appropriate agent for resolution. This ensures bugs are handled efficiently based on their impact.

## Trigger
- User runs `/bug-triage #<issue-number>`
- User says "triage this bug" or "new bug reported"
- Bug issue is created in GitHub
- Production error alert received

## Agents Involved
- **Claude** (facilitator) - Leads triage process
- **Scrum Master** - Assigns priority and sprint placement
- **Tech Lead** - Assesses technical complexity
- **QA Tester** - Helps reproduce and verify
- **Security** - Evaluates if security-related
- **DevOps** - Evaluates if infrastructure-related

## Skills Used
- `comment-issue` - To document triage decisions
- `move-issue` - To set status and priority

## Prerequisites
- Bug report exists (GitHub issue, user report, or alert)
- Access to application logs (helpful)
- Reproduction environment available

## Process

### Step 1: Receive Bug Report
Claude acknowledges: "Triaging bug report."

Gather initial information:
```bash
gh issue view <number> --json title,body,labels,author
```

### Step 2: Information Gathering

#### 2.1 Bug Report Quality Check
Verify report contains:
- [ ] Clear description of the issue
- [ ] Steps to reproduce
- [ ] Expected behavior
- [ ] Actual behavior
- [ ] Environment details
- [ ] Screenshots/logs (if applicable)

If incomplete, request more information from reporter.

#### 2.2 Reproduction Attempt
QA Tester attempts to reproduce:
- Follow provided steps
- Try variations
- Document reproduction rate (always/sometimes/rare)

### Step 3: Categorize Bug Type

Determine bug category:
- **Functional**: Feature doesn't work as intended
- **UI/UX**: Visual or usability issue
- **Performance**: Slow or resource-intensive
- **Security**: Potential vulnerability
- **Data**: Incorrect data or data loss
- **Integration**: Third-party or API issue
- **Infrastructure**: Server or deployment issue

### Step 4: Assess Severity

#### 4.1 Impact Analysis
Consider:
- How many users affected?
- Is there a workaround?
- Data loss or corruption risk?
- Security implications?
- Business impact?

#### 4.2 Severity Classification

| Severity | Description | Examples |
|----------|-------------|----------|
| Critical | System unusable, data loss, security breach | App crash, payment failure, auth bypass |
| High | Major feature broken, no workaround | Cannot create account, search broken |
| Medium | Feature impaired, workaround exists | Filter not working, slow load |
| Low | Minor issue, cosmetic | Typo, alignment off, minor UI glitch |

### Step 5: Determine Priority

Consider:
- Severity level
- Number of affected users
- Business criticality
- Sprint capacity
- Dependencies

#### Priority Matrix

| Priority | Action | Timeline |
|----------|--------|----------|
| P0 | Drop everything | Immediate |
| P1 | Current sprint | This sprint |
| P2 | Next sprint | Schedule for next sprint |
| P3 | Backlog | When capacity allows |

### Step 6: Technical Assessment
Tech Lead evaluates:
- Root cause hypothesis
- Affected components
- Estimated fix complexity (S/M/L/XL)
- Risk of regression

### Step 7: Security Check
If potential security issue:
- Route to Security agent
- Follow security incident process
- Consider disclosure timeline

### Step 8: Assign Responsibility

#### 8.1 Determine Owner
Based on bug type:
- Code bugs → **Tech Lead**
- Security bugs → **Security**
- Infrastructure bugs → **DevOps**
- UI bugs → **Tech Lead**

#### 8.2 Update Issue
```bash
# Add labels
gh issue edit <number> --add-label "bug,severity-[level],priority-[level]"

# Assign owner
gh issue edit <number> --add-assignee <agent>
```

### Step 9: Document Triage Decision

Use `comment-issue` skill:
```
comment-issue #<number> "
## Triage Summary
- **Type**: [category]
- **Severity**: [Critical/High/Medium/Low]
- **Priority**: [P0/P1/P2/P3]
- **Complexity**: [S/M/L/XL]
- **Assigned to**: [agent]
- **Sprint**: [current/next/backlog]

### Analysis
[Brief technical assessment]

### Reproduction
[Steps confirmed, rate: X%]
"
```

### Step 10: Sprint Placement

SM decides placement:
- **P0**: Interrupt current sprint, immediate fix
- **P1**: Add to current sprint if capacity, else top of next
- **P2**: Add to next sprint backlog
- **P3**: Add to general backlog

Update status:
```
move-issue #<number> "Todo"
```

### Step 11: Notify Stakeholders
Claude summarizes triage outcome:
- What the bug is
- Severity and priority
- Who's assigned
- When it will be addressed

## Expected Outcome
- Bug is properly categorized and prioritized
- Root cause is hypothesized
- Owner is assigned
- Sprint placement is determined
- Stakeholders are informed
- Issue is ready for resolution

## Example Session

```
User: "/bug-triage #92"

Claude: "Triaging bug #92."

Claude: "Loading issue details..."
Claude: "Bug: 'Users cannot reset password'
         Reported by: customer-support
         Environment: Production"

Claude: "Checking report quality..."
Claude: "[x] Clear description
         [x] Steps to reproduce
         [x] Expected: Reset email sent
         [x] Actual: Error 500
         [x] Environment: Production
         [ ] No logs attached"

QA: "Attempting reproduction..."
QA: "Confirmed. Reproduction rate: 100%
     Steps:
     1. Go to /forgot-password
     2. Enter valid email
     3. Click 'Reset'
     4. Error 500 returned

     Workaround: None found."

Claude: "Bug type: Functional (auth feature broken)"

Claude: "Assessing severity..."
Claude: "Impact analysis:
         - All users affected when resetting password
         - No workaround available
         - No data loss
         - No direct security breach (but auth-related)"

Security: "Reviewing security implications...
           Not a direct security issue, but blocking
           password reset could be used in targeted attack.
           Recommend High severity."

Claude: "Severity: HIGH (critical auth feature broken)"
Claude: "Priority: P1 (current sprint)"

Tech Lead: "Technical assessment:
            - Likely cause: Recent email service change
            - Affected: auth-service, email-service
            - Complexity: S (probably config/integration issue)
            - Low regression risk

            I'll handle this one."

SM: "Adding to current sprint. We have capacity.
     Moving task #88 to next sprint to make room."

Claude: "Updating issue..."
Claude: [Labels: bug, severity-high, priority-p1]
Claude: [Assigned: Tech Lead]
Claude: [comment-issue with triage summary]
Claude: [move-issue #92 "Todo"]

Claude: "Triage Complete for Bug #92:

         Summary:
         - Bug: Password reset returns Error 500
         - Severity: HIGH
         - Priority: P1 (Current Sprint)
         - Complexity: S
         - Assigned: Tech Lead

         Action: Added to current sprint for
         immediate resolution.

         Tech Lead will investigate email service
         integration as likely root cause."
```
