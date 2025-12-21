# Agile Team Workflows

This directory contains all workflow definitions that guide Claude on how to handle different Scrum ceremonies and processes.

## How Workflows Work

Each workflow file defines:
- **Trigger**: What activates this workflow
- **Agents**: Which agents participate
- **Steps**: Detailed step-by-step process
- **Skills Used**: Which skills agents use
- **Expected Outcome**: What should happen at the end

## Workflow List

| # | Workflow | File | Trigger |
|---|----------|------|---------|
| 1 | Refinement | `refinement-flow.md` | `/refinement` or before sprint planning |
| 2 | Sprint Planning | `sprint-planning-flow.md` | `/sprint-planning` (requires refined tasks) |
| 3 | Work Flow | `work-flow.md` | "Let's start working" |
| 4 | Daily Standup | `daily-standup-flow.md` | `/daily-standup` or every morning |
| 5 | Sprint Review | `sprint-review-flow.md` | End of sprint |
| 6 | Sprint Retrospective | `sprint-retro-flow.md` | End of sprint, after review |
| 7 | Code Review | `code-review-flow.md` | PR created or `/code-review` |
| 8 | Deploy | `deploy-flow.md` | `/deploy` or merge to main |
| 9 | Security Audit | `security-audit-flow.md` | On demand or periodic |
| 10 | Bug Triage | `bug-triage-flow.md` | New bug issue |
| 11 | Feature Request | `feature-request-flow.md` | New feature issue |

## Critical Rule

**Refinement MUST happen before Sprint Planning.**

Tasks that are not refined cannot enter a sprint. If Sprint Planning detects no refined tasks, it will automatically initiate a Refinement session.

## Workflow Sequence

```
Refinement → Sprint Planning → Work Flow (daily) → Sprint Review → Retrospective
                                    ↓
                              Daily Standup
```
