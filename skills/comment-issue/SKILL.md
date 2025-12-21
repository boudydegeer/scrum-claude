---
name: comment-issue
description: Add a comment to a GitHub issue. Use to document progress, report errors, add technical notes, or update stakeholders.
---

# Comment Issue Skill

Add a comment to a GitHub issue to document progress, decisions, or findings.

## Usage

When you need to add information to an issue, use this skill by specifying:
1. The issue number
2. The comment content

## How to Execute

### Add Comment to Issue
```bash
gh issue comment <issue-number> --body "<comment-content>"
```

### Add Comment to Pull Request
```bash
gh pr comment <pr-number> --body "<comment-content>"
```

## Comment Templates

### Starting Work
```markdown
**Starting work on this issue**

Agent: [Agent Name]
Branch: `feature/issue-<number>`
Approach: [Brief description of planned approach]
```

### Progress Update
```markdown
**Progress Update**

- [x] Step 1 completed
- [ ] Step 2 in progress
- [ ] Step 3 pending

Notes: [Any relevant notes]
```

### Implementation Complete
```markdown
**Implementation Complete**

**Changes made:**
- [List of changes]

**Technical decisions:**
- [Key decisions and rationale]

**Tests added:**
- [List of tests]

Ready for QA review.
```

### QA Feedback - Issues Found
```markdown
**QA Review - Issues Found**

**Issues:**
1. [Issue description] - Line X in file.ts
2. [Issue description] - Behavior in scenario Y

**Steps to reproduce:**
1. [Steps]

**Expected vs Actual:**
- Expected: [X]
- Actual: [Y]

Moving back to In Progress for fixes.
```

### QA Feedback - Approved
```markdown
**QA Review - Approved**

**Tested:**
- [x] Acceptance criteria verified
- [x] Edge cases tested
- [x] No regressions found

Moving to Done.
```

### Refinement Notes
```markdown
**Refinement Notes**

**Acceptance Criteria:**
- [ ] [Criterion 1]
- [ ] [Criterion 2]

**Estimate:** [S/M/L/XL]

**Dependencies:**
- [Dependency 1]

**Technical Notes:**
- [Notes from Tech Lead]

Marked as Refined.
```

### Blocker Reported
```markdown
**Blocker Identified**

**Issue:** [Description of blocker]

**Impact:** [How it affects progress]

**Needed:** [What's needed to unblock]

**Assigned to:** @[person/team]
```

## Examples

### Document Technical Decision
```
comment-issue #42 "Implemented OAuth2 using the passport.js library.
Chose this over custom implementation for better security and maintainability."
```

### Report QA Error
```
comment-issue #42 "Found issue: Session expires after 5 minutes instead of 24 hours.
Location: src/auth/session.ts line 45"
```

### Add Refinement Notes
```
comment-issue #42 "Refined with Product Owner.
Acceptance: User can login with Google, session persists 24h.
Estimate: M. Dependencies: Auth provider setup."
```

## When to Use

- **Starting work**: Document your approach
- **During implementation**: Note key decisions
- **After implementation**: Summarize changes
- **QA review**: Document findings (pass or fail)
- **Refinement**: Add criteria and estimates
- **Blockers**: Report what's blocking progress

## Output

After executing, confirm:
```
Comment added to issue #<number>
```
