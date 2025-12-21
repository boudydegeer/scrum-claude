---
name: brainstorm
description: Refine feature ideas into detailed designs through collaborative dialogue. Use for large or ambiguous features before implementation. Consults relevant agents (Tech Lead, Security, DevOps, QA) based on feature type.
---

# Brainstorm Skill

Transform vague feature ideas into complete, well-structured designs through collaborative dialogue and expert consultation.

## Overview

### Purpose
- Transform vague or incomplete feature ideas into comprehensive technical designs
- Validate requirements through structured questioning
- Incorporate expert input from relevant agents
- Produce actionable Epics ready for implementation planning

### When to Use
- Large features that span multiple components
- Ambiguous requirements that need clarification
- Features with security, infrastructure, or architectural implications
- New functionality where the approach isn't immediately clear
- Any idea that would benefit from structured refinement

### Output
- GitHub Epic issue with complete design documentation
- Structured sections covering problem, solution, and implementation guidance
- Input from relevant expert agents synthesized into the design

---

## Phase 1: Understand the Idea

### Process
Ask questions **one at a time**, waiting for the user's response before proceeding. This ensures thoughtful answers and allows for follow-up clarification.

### Question Categories

#### 1. Problem Definition
```
What problem does this feature solve?

A) Users can't do X at all today
B) Users can do X, but it's slow/cumbersome
C) Users need a new capability for Y
D) Technical debt or maintenance issue
E) Other (please describe)
```

#### 2. Target Users
```
Who will use this feature?

A) End users (customers)
B) Internal team members
C) API consumers / developers
D) Administrators
E) Multiple groups (please specify)
```

#### 3. Scope Definition
```
What's the minimum viable version of this feature?

A) Just the core functionality
B) Core + basic configuration options
C) Full implementation with all edge cases
D) Not sure yet - need to explore
```

#### 4. Constraints & Dependencies
```
Are there any constraints I should know about?

A) Must integrate with existing system X
B) Has security/compliance requirements
C) Needs to support legacy compatibility
D) Has performance requirements
E) No specific constraints
F) Multiple (please list)
```

#### 5. Timeline Expectations
```
What's the expected timeline?

A) Urgent - needed this sprint
B) Near-term - next 1-2 sprints
C) Medium-term - within the quarter
D) No specific deadline
```

### Follow-up Questions
Based on answers, ask clarifying questions such as:
- "You mentioned integration with X - can you describe the current interface?"
- "What happens today when users encounter this problem?"
- "Are there any similar features in competitors we should consider?"

### Summary Before Proceeding
Before moving to Phase 2, summarize understanding:

```
**Understanding Summary**

Problem: [Synthesized problem statement]
Users: [Target user groups]
Scope: [What's included/excluded]
Constraints: [Key constraints identified]

Does this accurately capture your vision? (Y/N or corrections)
```

---

## Phase 2: Consult Relevant Agents

### Agent Detection Matrix

Analyze the feature requirements and consult the appropriate agents:

| Keywords/Topics | Agent | Consultation Focus |
|----------------|-------|-------------------|
| API, endpoints, REST, GraphQL, architecture, database, schema, patterns | **Tech Lead** | Technical approach, architecture decisions, patterns to follow |
| Authentication, authorization, permissions, tokens, secrets, sensitive data, GDPR, compliance | **Security** | Security requirements, threat model, data protection |
| Deploy, CI/CD, infrastructure, scaling, monitoring, containers, cloud, environments | **DevOps** | Infrastructure needs, deployment strategy, observability |
| Testing strategy, test coverage, QA approach, edge cases, regression | **QA** | Test plan, acceptance criteria validation, edge cases |

### Consultation Format

For each relevant agent, use this format:

```markdown
## Agent Consultation: [Agent Name]

**Feature Context:**
[Brief summary of the feature]

**Specific Questions:**
1. [Question relevant to their domain]
2. [Question relevant to their domain]
3. [Question relevant to their domain]

**Key Requirements to Address:**
- [Requirement 1]
- [Requirement 2]
```

### Agent Response Integration

After consulting agents, synthesize their input:

```markdown
## Expert Input Summary

### Tech Lead Recommendations
- [Key architectural decision]
- [Pattern to follow]
- [Technical approach]

### Security Requirements (if applicable)
- [Security measure 1]
- [Security measure 2]

### Infrastructure Needs (if applicable)
- [Infrastructure requirement]
- [Deployment consideration]

### Testing Strategy (if applicable)
- [Test approach]
- [Coverage expectations]
```

### Conflict Resolution
If agents provide conflicting recommendations:
1. Present both perspectives to the user
2. Explain trade-offs of each approach
3. Ask user to decide or suggest a balanced approach

---

## Phase 3: Create Epic in GitHub

### Epic Template

```markdown
## Problem Statement
[Clear description of the problem this feature solves, synthesized from Phase 1]

## User Story
As a [user type identified in Phase 1]
I want [the functionality described]
So that [the benefit/outcome]

## Technical Approach
[Technical design from Phase 2 agent consultations]

### Architecture
- [Key architectural decisions]
- [Components involved]
- [Integrations needed]

### Patterns & Standards
- [Patterns to follow]
- [Coding standards to apply]

## Acceptance Criteria
- [ ] [Criterion derived from scope definition]
- [ ] [Criterion derived from scope definition]
- [ ] [Criterion derived from scope definition]
- [ ] [Criterion from agent input]

## Security Considerations
[Include only if Security agent was consulted]
- [Security requirement 1]
- [Security requirement 2]

## Infrastructure Notes
[Include only if DevOps agent was consulted]
- [Infrastructure requirement 1]
- [Deployment consideration 1]

## Testing Strategy
[Include only if QA agent was consulted]
- [Test approach]
- [Coverage requirements]

## Constraints
- [Constraint from Phase 1]
- [Timeline: X]

## Implementation Tasks
<!-- Will be generated by write-plan skill -->
```

### Create Epic Command

```bash
gh issue create \
  --title "[Epic] <Feature Title>" \
  --body "<Epic content from template>" \
  --label "epic" \
  --label "feature"
```

### After Creation
1. Note the issue number returned
2. Confirm creation to user with link

---

## Checkpoint

After creating the Epic, ask the user:

```
Epic #[NUMBER] created successfully: [LINK]

Would you like me to generate a detailed implementation plan with sub-tasks?
This will break down the Epic into granular, TDD-ready tasks.

A) Yes - generate implementation plan now
B) No - I'll handle planning separately
```

### If Yes (A)
```
Invoking write-plan skill to generate implementation tasks for Epic #[NUMBER]...
```
Then proceed to invoke the `write-plan` skill.

### If No (B)
```
Epic #[NUMBER] is ready for your team. You can:
- Add it to your backlog for refinement
- Invoke /agile:write-plan later when ready
- Manually create implementation tasks

Good luck with the feature!
```

---

## Examples

### Example: Complete Brainstorm Session

**User:** I want to add Slack notifications to our app

**Claude (Phase 1):**
```
Let's refine this idea. First question:

What problem does adding Slack notifications solve?

A) Users miss important updates because they don't check the app
B) Users want real-time alerts for specific events
C) Team needs to be notified of system events
D) Other (please describe)
```

**User:** B - real-time alerts for specific events

**Claude:**
```
Got it - real-time alerts for specific events.

Who will configure and receive these notifications?

A) End users (customers)
B) Internal team members
C) Administrators only
D) Both end users and admins
```

**User:** D - both

**Claude:**
```
So both end users and admins will interact with notifications.

What's the minimum viable version you envision?

A) Basic notifications for 1-2 event types
B) Configurable notifications for multiple events
C) Full notification center with preferences, channels, scheduling
D) Not sure - let's explore
```

**User:** B - configurable for multiple events

**Claude:**
```
Are there any constraints I should know about?

A) Must integrate with existing system X
B) Has security/compliance requirements
C) Needs to support legacy compatibility
D) Has performance requirements
E) No specific constraints
F) Multiple (please list)
```

**User:** F - We need to handle rate limits from Slack, and some events contain sensitive data

**Claude:**
```
Thanks. One more question:

What's the expected timeline?

A) Urgent - needed this sprint
B) Near-term - next 1-2 sprints
C) Medium-term - within the quarter
D) No specific deadline
```

**User:** B - next 1-2 sprints

**Claude:**
```
**Understanding Summary**

Problem: Users need real-time Slack alerts for specific events in the application
Users: Both end users and administrators
Scope: Configurable notifications for multiple event types (not full notification center)
Constraints:
  - Must handle Slack API rate limits
  - Some events contain sensitive data (security consideration)
Timeline: Near-term (1-2 sprints)

Does this accurately capture your vision? (Y/N or corrections)
```

**User:** Y

**Claude (Phase 2):**
```
Based on this feature, I'll consult with:
- **Tech Lead**: For integration architecture and rate limit handling
- **Security**: For handling sensitive data in notifications

## Agent Consultation: Tech Lead

**Feature Context:**
Slack notification system with configurable event triggers for users and admins.

**Questions:**
1. What pattern should we use for the notification dispatch system?
2. How should we handle Slack rate limits (429 responses)?
3. Should we use webhooks or the Slack API directly?

[Tech Lead provides recommendations...]

## Agent Consultation: Security

**Feature Context:**
Notifications may contain event data, some of which is sensitive.

**Questions:**
1. How should we sanitize sensitive data before sending to Slack?
2. Do we need encryption for the Slack webhook URLs?
3. Should users consent to data being sent to external services?

[Security provides recommendations...]

## Expert Input Summary

### Tech Lead Recommendations
- Use event-driven architecture with a message queue
- Implement exponential backoff for rate limit handling
- Use Slack webhooks for simplicity, upgrade to API if needed

### Security Requirements
- Implement data classification and sanitization layer
- Encrypt webhook URLs at rest
- Add user consent toggle for external notifications
```

**Claude (Phase 3):**
```
Creating Epic in GitHub...
```

```bash
gh issue create \
  --title "[Epic] Slack Notifications Integration" \
  --body "## Problem Statement
Users miss important real-time updates because they need to actively check the application. Adding Slack notifications allows users to receive alerts in their existing workflow.

## User Story
As an application user or administrator
I want to receive configurable Slack notifications for important events
So that I can respond quickly without constantly checking the app

## Technical Approach

### Architecture
- Event-driven notification system with message queue
- Webhook-based integration with Slack
- Configuration UI for users to select events

### Patterns & Standards
- Exponential backoff for rate limit handling
- Event sourcing for notification dispatch
- Repository pattern for notification preferences

## Acceptance Criteria
- [ ] Users can connect their Slack workspace
- [ ] Users can select which events trigger notifications
- [ ] Notifications are delivered within 30 seconds of event
- [ ] Rate limits are handled gracefully with retry logic
- [ ] Sensitive data is sanitized before sending

## Security Considerations
- Implement data classification layer to identify sensitive fields
- Sanitize PII and sensitive data before dispatch
- Encrypt webhook URLs at rest
- Add user consent toggle for external data sharing

## Constraints
- Must handle Slack API rate limits (tier 2: 20+ per minute)
- Timeline: 1-2 sprints

## Implementation Tasks
<!-- Will be generated by write-plan skill -->" \
  --label "epic" \
  --label "feature"
```

**Claude:**
```
Epic #47 created successfully: https://github.com/org/repo/issues/47

Would you like me to generate a detailed implementation plan with sub-tasks?
This will break down the Epic into granular, TDD-ready tasks.

A) Yes - generate implementation plan now
B) No - I'll handle planning separately
```

**User:** A

**Claude:**
```
Invoking write-plan skill to generate implementation tasks for Epic #47...
```

---

## Best Practices

### During Questioning
- Ask one question at a time
- Provide clear multiple-choice options when possible
- Always offer an "Other" option for open-ended responses
- Summarize understanding before moving forward

### During Agent Consultation
- Only consult agents relevant to the feature
- Ask specific, actionable questions
- Synthesize conflicting advice clearly

### During Epic Creation
- Use clear, scannable formatting
- Include only sections that apply
- Make acceptance criteria specific and testable
- Note dependencies and constraints prominently

### Checkpoints
- Always get confirmation before creating issues
- Provide clear options for next steps
- Don't assume the user wants to continue to write-plan
