---
allowed-tools: Read, Write, Bash(gh:*)
description: Start a backlog refinement session to prepare tasks for sprint planning
---

# Backlog Refinement Session

Start an interactive refinement session to prepare backlog items for sprint planning.

## Prerequisites

Check that configuration exists:
!`cat .scrum-claude.json 2>/dev/null || echo "ERROR: Run /agile:setup first"`

## Load Configuration

```bash
CONFIG=$(cat .scrum-claude.json)
PROJECT_NUM=$(echo "$CONFIG" | jq -r '.github.project.number')
OWNER=$(echo "$CONFIG" | jq -r '.github.project.owner')
```

## Fetch Unrefined Items

Get items that are NOT marked as refined:

```bash
gh project item-list $PROJECT_NUM --owner "$OWNER" --format json --limit 50
```

Filter for items in Backlog or Todo that lack refinement indicators.

## Refinement Process

**For each unrefined item, follow the refinement-flow workflow:**

See: `/workflows/refinement-flow.md`

### Per Item:

1. **Display Item**
   - Title
   - Current description
   - Labels/type

2. **Analyze**
   - If technical complexity unclear → Consult Tech Lead
   - If security concerns → Consult Security agent
   - If infrastructure needs → Consult DevOps agent

3. **Discuss with User**
   - "What are the acceptance criteria?"
   - "Any dependencies on other work?"
   - "Estimated complexity? (S/M/L/XL)"

4. **Update Issue**
   Use comment-issue skill to add:
   ```
   📋 **Refinement Notes**

   **Acceptance Criteria:**
   - [ ] Criterion 1
   - [ ] Criterion 2

   **Estimate:** [S/M/L/XL]
   **Dependencies:** [None / List]
   **Technical Notes:** [From experts]

   ✅ Marked as Refined
   ```

5. **Mark as Refined**
   Add "refined" label or update field:
   ```bash
   gh issue edit <number> --add-label "refined"
   ```

6. **Continue or Stop**
   Ask: "Continue with next item, or stop here?"

## Session Summary

At end of session, provide summary:
- Items refined this session
- Items remaining to refine
- Ready for sprint planning: Yes/No

## Commands for Experts

When consulting expert agents:

**Tech Lead**: "What's the technical approach and complexity for this task?"
**Security**: "Are there security considerations for this task?"
**DevOps**: "What infrastructure or deployment considerations exist?"
**Product Owner**: "Can you clarify the business requirements?"

## Example Session

```
Claude: "Starting refinement session. Found 5 unrefined items."

Claude: "Item #42: 'Add user authentication'
         Description: Allow users to login
         Type: Feature"

Claude: "Let me consult Tech Lead on technical approach..."

Tech Lead: "This requires OAuth2. Recommend using passport.js.
            Complexity: Medium. Dependencies: Need auth provider setup."

Claude: "User, what acceptance criteria?"
User: "Login with Google, session lasts 24 hours, logout button"

Claude: "Estimate for this task? (S/M/L/XL)"
User: "M"

Claude: "Updating issue #42 with refinement notes..."
Claude: "Issue #42 marked as refined."

Claude: "Continue with next item?"
```
