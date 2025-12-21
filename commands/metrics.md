---
allowed-tools: Read, Bash(gh:*)
description: Show velocity, burndown, and team health metrics for sprint analysis
argument-hint: [--sprint N] [--history]
---

# Sprint Metrics

## Overview

View sprint performance metrics including velocity trends, burndown progress, and estimation accuracy.

## Prerequisites
!`cat .scrum-claude.json 2>/dev/null || echo "ERROR: Run /agile:setup first"`

## Options

| Option | Description |
|--------|-------------|
| `--sprint N` | Show metrics for specific sprint |
| `--history` | Show all historical data |
| `--export` | Export to markdown file |

## Process

### Step 1: Get Velocity Data
**Use MCP tool `get_velocity_data`**

Display:
```
┌─────────────────────────────────────────────────────────┐
│  VELOCITY METRICS                                       │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  Average Velocity: XX pts/sprint                        │
│                                                         │
│  Sprint History:                                        │
│  ┌────────┬───────────┬───────────┬────────────┐       │
│  │ Sprint │ Committed │ Completed │ Rate       │       │
│  ├────────┼───────────┼───────────┼────────────┤       │
│  │   5    │    15     │    12     │  80%       │       │
│  │   4    │    12     │    11     │  92%       │       │
│  │   3    │    10     │    10     │ 100%       │       │
│  └────────┴───────────┴───────────┴────────────┘       │
│                                                         │
│  Trend: ↗️ Improving (+2 pts vs last 3 avg)             │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

### Step 2: Calculate Burndown
**Use MCP tool `get_board_state`**

```
┌─────────────────────────────────────────────────────────┐
│  BURNDOWN - Sprint X (Day Y of Z)                       │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  Points remaining: XX / YY                              │
│                                                         │
│  YY │ ·                                                 │
│     │  ·  ·                                             │
│     │      ·  ·  Ideal                                  │
│     │          ·  ·                                     │
│  XX │──●────────────·──·──                              │
│     │    ●                 ·                            │
│     │      ●  ●  Actual       ·                         │
│   0 │──────────────────────────·─                       │
│     └─────────────────────────────                      │
│       D1  D2  D3  D4  D5  ...  DZ                       │
│                                                         │
│  Status: ⚠️ Slightly behind (2 pts)                     │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

### Step 3: Estimation Accuracy
```
┌─────────────────────────────────────────────────────────┐
│  ESTIMATION ACCURACY                                    │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  Last 10 tasks:                                         │
│  • On target (±20%): 7 tasks                           │
│  • Underestimated: 2 tasks                             │
│  • Overestimated: 1 task                               │
│                                                         │
│  Accuracy score: 70%                                    │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

### Step 4: Recommendations
Based on metrics, provide actionable insights:
- If velocity dropping: "Consider reducing sprint scope"
- If estimation off: "Review estimation process in retro"
- If ahead of schedule: "Capacity for stretch goals"
