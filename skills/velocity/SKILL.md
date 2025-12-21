---
name: velocity
description: Calculate and track sprint velocity metrics. Use to understand team capacity, predict future sprints, and analyze estimation accuracy.
---

# Velocity Skill

## Overview

Track and analyze sprint velocity to improve planning accuracy. Velocity = story points completed per sprint.

## When to Use

- During sprint planning (predict capacity)
- At sprint end (record completed points)
- During retrospective (analyze trends)

## Calculating Velocity

### Get Historical Velocity
**Use MCP tool `get_velocity_data`**

Displays:
- Average velocity across sprints
- Per-sprint breakdown
- Completion rate (committed vs completed)

### Record Sprint Velocity
**Use MCP tool `record_sprint_velocity`**

Required data:
- Sprint number
- Points committed (at sprint start)
- Points completed (at sprint end)
- Start and end dates

## Using Velocity for Planning

### Capacity Calculation
```
Next Sprint Capacity = Average Velocity × Confidence Factor

Confidence Factors:
- Stable team, no holidays: 1.0
- Some unknowns: 0.85
- New team members or holidays: 0.7
```

### Example
```
Last 3 sprints: 8, 12, 10 pts
Average: 10 pts
Next sprint (holidays): 10 × 0.7 = 7 pts capacity
```

## Metrics to Track

| Metric | Formula | Healthy Range |
|--------|---------|---------------|
| Velocity | Points completed | Stable ±20% |
| Completion Rate | Completed / Committed | 80-100% |
| Velocity Trend | Current vs Average | Stable or up |

## Integration with Sprint Planning

During `/agile:sprint-planning`:
1. Get average velocity
2. Apply confidence factor
3. Select tasks up to capacity
4. Track committed points

During `/agile:retrospective`:
1. Calculate points completed
2. Record velocity data
3. Analyze trend
4. Discuss improvements if below average

## Commands

```bash
# Get velocity data
/agile:metrics

# Record velocity (typically automated at sprint end)
# Use MCP tool: record_sprint_velocity
```
