---
name: estimate
description: Facilitate collaborative estimation with multiple agents. Each agent provides estimate based on their expertise, discusses variance, and reaches consensus.
---

# Estimate Skill

## Overview

Run planning poker style estimation with AI agents. Each agent estimates based on their domain expertise, variances are discussed, and consensus is reached.

## When to Use

- During backlog refinement
- Before sprint planning
- Via `/agile:estimate` command

## Participating Agents

| Agent | Estimation Focus |
|-------|------------------|
| Tech Lead | Implementation complexity, architecture |
| QA Tester | Testing effort, edge cases |
| Security | Security implications, audit needs |
| DevOps | Infrastructure, deployment complexity |

## Process

### Step 1: Present Issue
```
Read issue from GitHub:
- Title and description
- Acceptance criteria
- Labels and context
```

### Step 2: Collect Estimates
Each agent considers:
- Their domain expertise
- Similar past tasks
- Hidden complexity
- Dependencies

### Step 3: Detect Variance
```
IF max_estimate - min_estimate > 2:
  → Trigger discussion
  → High estimator explains concerns
  → Low estimator responds
  → Iterate until consensus
```

### Step 4: Reach Consensus
```
Consensus methods:
1. Agreement: All within 2 points → use median
2. Discussion: Talk through differences → re-estimate
3. Escalate: Can't agree → flag for human
```

### Step 5: Record Estimate
```
Update GitHub issue with:
- Estimate label (e.g., "estimate:8")
- Estimation notes in comment
```

## Fibonacci Scale

| Points | Meaning | Typical Duration |
|--------|---------|------------------|
| 1 | Trivial | < 1 hour |
| 2 | Simple | 1-2 hours |
| 3 | Small | Half day |
| 5 | Medium | 1 day |
| 8 | Large | 2-3 days |
| 13 | Very Large | 1 week |
| 21 | Epic | Should be broken down |

## Confidence Levels

After estimation, assess confidence:
```
High:   Well-understood, similar to past work
Medium: Some unknowns but manageable
Low:    Many unknowns, needs spike/research
```

Low confidence → Add buffer or spike task first.

## Historical Accuracy

Track estimation accuracy:
```
Issue #45: Estimated 5, Actual 6 (20% under)
Issue #46: Estimated 8, Actual 7 (12% over)

Average accuracy: 85%
Trend: Slightly underestimating
```
