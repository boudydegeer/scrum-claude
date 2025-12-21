# Code Review Flow

## Overview
Code Review is the process of systematically examining code changes before they are merged. The Code Reviewer agent evaluates PRs against quality standards, security best practices, and project conventions to ensure only high-quality code enters the codebase.

## Trigger
- User runs `/code-review #<PR-number>`
- User says "review this PR" or "review PR #123"
- PR is opened and assigned for review
- Task moves to "In Review" status

## Agents Involved
- **Claude** (coordinator) - Routes and tracks review
- **Code Reviewer** - Primary reviewer, checks code quality
- **Security** - Reviews security implications (when flagged)
- **Tech Lead** - Consulted for architectural decisions
- **QA Tester** - Verifies test coverage

## Skills Used
- `comment-issue` - To post review comments
- `review-pr` - To approve/request changes on PR
- `move-issue` - To update task status based on review

## Prerequisites
- Pull Request exists in repository
- PR is linked to a task/issue
- GitHub repository configured

## Process

### Step 1: Load PR Information
```bash
gh pr view <number> --json title,body,files,additions,deletions,author
gh pr diff <number>
```

### Step 2: Initial Assessment
Code Reviewer evaluates:
- PR size (small/medium/large)
- Files changed and their types
- Risk level (core logic, utils, tests, config)

### Step 3: Review Checklist

#### 3.1 Code Quality
- [ ] Code follows project style guide
- [ ] No code duplication
- [ ] Functions are focused and well-named
- [ ] No commented-out code
- [ ] No debug statements left in

#### 3.2 Logic & Correctness
- [ ] Logic is correct and handles edge cases
- [ ] No obvious bugs or errors
- [ ] Error handling is appropriate
- [ ] No race conditions or async issues

#### 3.3 Testing
- [ ] Tests are included for new functionality
- [ ] Tests cover edge cases
- [ ] Existing tests still pass
- [ ] Test names are descriptive

#### 3.4 Security (if applicable)
- [ ] No hardcoded secrets
- [ ] Input validation present
- [ ] No SQL injection vulnerabilities
- [ ] Authentication/authorization correct

#### 3.5 Performance
- [ ] No obvious performance issues
- [ ] No N+1 queries
- [ ] Large operations are optimized
- [ ] Memory usage is reasonable

#### 3.6 Documentation
- [ ] Complex logic is commented
- [ ] Public APIs are documented
- [ ] README updated if needed

### Step 4: Security Review (if needed)
If PR touches:
- Authentication/authorization
- Data handling
- External APIs
- User input processing

Then route to **Security** agent for additional review.

### Step 5: Compile Review Feedback

#### 5.1 Categorize Issues
- **Blocking**: Must fix before merge
- **Suggestion**: Should consider fixing
- **Nitpick**: Optional, minor improvements
- **Question**: Needs clarification

#### 5.2 Write Review Comments
For each issue:
- Point to specific line/file
- Explain the problem
- Suggest a solution

### Step 6: Submit Review

#### 6.1 If Issues Found (Request Changes)
```bash
gh pr review <number> --request-changes --body "Review feedback..."
```
Use `move-issue` to update linked task:
```
move-issue #<issue> "In Progress"
```

#### 6.2 If Minor Issues (Comment)
```bash
gh pr review <number> --comment --body "Minor suggestions..."
```
Keep status as "In Review"

#### 6.3 If Approved
```bash
gh pr review <number> --approve --body "LGTM! Approved."
```
Notify that PR is ready to merge.

### Step 7: Follow-up
If changes requested:
- Wait for author to address feedback
- Re-review when updated
- Repeat until approved

## Review Decision Matrix

| Blocking Issues | Suggestions | Decision |
|----------------|-------------|----------|
| Yes            | Any         | Request Changes |
| No             | Many        | Comment |
| No             | Few         | Approve with Comments |
| No             | None        | Approve |

## Expected Outcome
- PR is thoroughly reviewed against quality standards
- Feedback is constructive and actionable
- Security concerns are flagged when present
- Clear decision: Approved / Changes Requested
- Linked task status reflects review outcome

## Example Session

```
User: "/code-review #87"

Claude: "Starting code review for PR #87."

Code Reviewer: "Loading PR #87..."
Code Reviewer: "PR: 'Add user profile page'
                Author: developer
                Files: 5 changed (+180, -12)
                Risk: Medium (touches user data)"

Code Reviewer: "Starting checklist review..."

Code Reviewer: "Code Quality:
                [x] Follows style guide
                [x] No duplication
                [!] Line 45: Function too long (80 lines)
                [x] No debug statements"

Code Reviewer: "Logic & Correctness:
                [x] Logic correct
                [!] Line 72: Missing null check
                [x] Error handling present"

Code Reviewer: "Testing:
                [x] Tests included
                [!] Missing test for empty profile case
                [x] Existing tests pass"

Code Reviewer: "This PR touches user data. Routing to Security."

Security: "Reviewing security aspects...
           [x] No hardcoded secrets
           [x] Input validated
           [!] Line 89: User ID should be sanitized
           [x] Auth checks present"

Code Reviewer: "Compiling review:

                BLOCKING:
                - Line 72: Add null check for user.profile
                - Line 89: Sanitize userId before query

                SUGGESTIONS:
                - Line 45: Consider breaking into smaller functions
                - Add test for empty profile scenario

                Requesting changes."

Code Reviewer: [gh pr review 87 --request-changes --body "..."]
Code Reviewer: [move-issue #42 "In Progress"]

Claude: "PR #87 review complete. Changes requested.
         2 blocking issues, 2 suggestions.
         Task #42 moved back to In Progress."
```
