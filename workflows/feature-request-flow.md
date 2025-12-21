# Feature Request Flow

## Overview
Feature Request Flow handles the intake and evaluation of new feature ideas. The Product Owner assesses the request against product vision and priorities, determines initial sizing, and adds approved features to the backlog for future refinement.

## Trigger
- User runs `/feature-request`
- User says "new feature idea" or "I want to request a feature"
- Stakeholder submits feature request
- Feature suggestion from user feedback

## Agents Involved
- **Claude** (facilitator) - Guides the process
- **Product Owner** - Evaluates against product vision, approves/rejects
- **Tech Lead** - Provides initial technical feasibility
- **Scrum Master** - Manages backlog placement

## Skills Used
- `create-issue` - To create feature in backlog
- `comment-issue` - To document evaluation

## Prerequisites
- Clear understanding of product vision
- Access to current backlog
- GitHub Project configured

## Process

### Step 1: Capture Feature Request
Claude gathers information:

1. **Feature Title**: Brief, descriptive name
2. **Problem Statement**: What problem does this solve?
3. **User Story**: As a [user], I want [feature] so that [benefit]
4. **Success Criteria**: How do we know it's successful?
5. **Requester**: Who is asking for this?

### Step 2: Initial Screening

#### 2.1 Clarity Check
Is the request clear enough to evaluate?
- If yes: Continue to evaluation
- If no: Ask clarifying questions

#### 2.2 Duplicate Check
```bash
gh issue list --search "[keywords]" --json title,number
```
Check if similar request already exists:
- If duplicate: Link to existing issue, close or merge
- If related: Note relationship

### Step 3: Product Owner Evaluation

#### 3.1 Strategic Alignment
PO evaluates:
- [ ] Aligns with product vision?
- [ ] Serves target users?
- [ ] Supports business goals?
- [ ] Fits product roadmap?

#### 3.2 Value Assessment
PO considers:
- User impact (how many users benefit?)
- Business value (revenue, retention, efficiency?)
- Competitive advantage?
- Strategic importance?

#### 3.3 Priority Assessment
Where does this fit among other priorities?
- Higher than existing backlog items?
- Same level?
- Lower?

### Step 4: Technical Feasibility
Tech Lead provides initial assessment:
- Is it technically possible?
- Major technical challenges?
- Dependencies on other features?
- Rough complexity estimate (T-shirt size)

### Step 5: Decision

#### 5.1 Approved
If PO approves:
- Add to product backlog
- Assign initial priority
- Flag for refinement

#### 5.2 Deferred
If interesting but not now:
- Add to "Ideas" or "Icebox"
- Document reasoning
- Set review date

#### 5.3 Rejected
If doesn't fit:
- Document reasoning
- Notify requester with explanation
- Close request gracefully

### Step 6: Create Backlog Item (if approved)

#### 6.1 Create Issue
```bash
gh issue create \
  --title "[Feature] <title>" \
  --body "<full feature description>" \
  --label "feature,needs-refinement"
```

#### 6.2 Add to Project
```bash
gh project item-add <project-number> --owner <owner> --url <issue-url>
```

#### 6.3 Set Initial Fields
- Priority: As determined by PO
- Size: Initial T-shirt estimate
- Status: "Backlog"

### Step 7: Document Decision

Use `comment-issue` or create summary:
```
## Feature Request Evaluation

**Request**: [title]
**Requester**: [who]
**Date**: [date]

### Evaluation
- Strategic Alignment: [Yes/Partial/No]
- User Value: [High/Medium/Low]
- Business Value: [High/Medium/Low]
- Technical Feasibility: [Yes/Partial/No]
- Estimated Size: [S/M/L/XL]

### Decision
**Status**: [Approved/Deferred/Rejected]
**Reasoning**: [explanation]
**Next Steps**: [what happens next]
```

### Step 8: Notify Stakeholders
Claude summarizes:
- Decision made
- Reasoning
- Next steps
- Timeline expectation (if approved)

## Evaluation Criteria Matrix

| Factor | High Value | Medium Value | Low Value |
|--------|-----------|--------------|-----------|
| User Impact | Many users, core workflow | Some users, helpful | Few users, nice-to-have |
| Business Value | Revenue/retention impact | Efficiency gains | Minor improvement |
| Strategic Fit | Core to vision | Supports vision | Tangential |
| Effort | Small (S/M) | Medium (M/L) | Large (L/XL) |

## Expected Outcome
- Feature request is properly documented
- Strategic fit is evaluated
- Technical feasibility is assessed
- Decision is made (approve/defer/reject)
- If approved: Added to backlog with initial sizing
- Requester is notified of outcome
- Decision reasoning is documented

## Example Session

```
User: "/feature-request"

Claude: "Let's capture your feature request."

Claude: "What's the feature you'd like to request?"
User: "Dark mode for the application"

Claude: "What problem does this solve?"
User: "Users complain about eye strain when using the app
       at night. It's hard to use in low-light conditions."

Claude: "User story: As a user, I want dark mode so that
         I can use the app comfortably in low-light conditions."
User: "Yes, that's right."

Claude: "How would we know this is successful?"
User: "Users can toggle dark mode, preference persists,
       all screens support dark theme."

Claude: "Checking for duplicates..."
Claude: "No existing dark mode request found."

Claude: "Routing to Product Owner for evaluation."

PO: "Evaluating feature request: Dark Mode

     Strategic Alignment:
     [x] Aligns with 'user experience' product pillar
     [x] Requested by target users
     [x] Common feature in competitive apps

     Value Assessment:
     - User Impact: HIGH (all users can benefit)
     - Business Value: MEDIUM (retention, satisfaction)
     - Competitive: Needed for parity

     Priority: Higher than some backlog items.
     This is a good addition to the roadmap."

Tech Lead: "Technical Feasibility Assessment:

            [x] Technically possible
            - Requires CSS variable system
            - Need to audit all components
            - Some third-party components may not support

            Complexity: M-L (medium-large)
            - UI component updates
            - State management for preference
            - Testing all screens

            Dependencies: None blocking

            Initial estimate: 2-3 sprints worth of work"

PO: "Decision: APPROVED

     Reasoning:
     - Strong user demand
     - Competitive necessity
     - Aligns with UX improvement goals

     Priority: P2 (not immediate, but within next quarter)

     Recommend breaking down in refinement:
     - Phase 1: Core pages
     - Phase 2: Full app coverage"

Claude: "Creating backlog item..."
Claude: [Creates GitHub issue with feature template]
Claude: [Adds to project with Priority: P2, Size: L]
Claude: [Labels: feature, needs-refinement, ux]

Claude: "Feature Request Complete!

         Summary:
         - Feature: Dark Mode
         - Decision: APPROVED
         - Priority: P2
         - Initial Size: L (Large)
         - Status: Added to backlog

         Next Steps:
         1. Will be refined in upcoming session
         2. Likely split into phases
         3. Target: Next quarter

         Issue created: #103"

SM: "I'll add this to the refinement agenda for
     next session. We'll break it into manageable
     chunks for sprint planning."
```
