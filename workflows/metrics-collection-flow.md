# Metrics Collection Flow

Automated collection and calculation of sprint metrics. Runs at key moments to maintain accurate performance data.

## Overview

Collect metrics throughout the sprint lifecycle to enable data-driven retrospectives and planning.

## Trigger Points

| Trigger | Metrics Collected |
|---------|-------------------|
| Sprint Start | Initial commitment, capacity |
| Task Complete | Points completed, time tracking |
| PR Merged | Quality metrics, cycle time |
| Sprint End | Final velocity, completion rate |
| Daily | Burndown update |

## Metrics Collected

### Velocity Metrics
```
- Points committed at sprint start
- Points completed at sprint end
- Completion rate (completed/committed)
- Velocity trend (vs last 3 sprints)
```

### Time Metrics
```
- Cycle time per task (start to done)
- Lead time (created to done)
- Time in each status
- Blocker duration
```

### Quality Metrics
```
- Quality gate pass rate
- Test coverage trend
- Bug escape rate
- Rework percentage
```

### Team Metrics
```
- Tasks per agent
- Intervention rate (human approvals)
- Blocker frequency
- Estimation accuracy
```

## Collection Process

### On Task Complete
```
1. Get task from GitHub issue
2. Calculate:
   - Time in progress
   - Actual vs estimated
   - Quality gate results
3. Update velocity data (MCP: record_sprint_velocity partial)
4. Store in .scrum-claude-metrics.json
```

### On Sprint End
```
1. Aggregate all task metrics
2. Calculate final velocity
3. Generate sprint summary
4. Store velocity data (MCP: record_sprint_velocity)
5. Prepare retrospective data
```

### Daily Update
```
1. Calculate burndown progress
2. Identify at-risk items
3. Update dashboard data
```

## Storage

Metrics stored in `.scrum-claude-metrics.json`:
```json
{
  "sprints": [
    {
      "number": 5,
      "startDate": "2025-12-01",
      "endDate": "2025-12-14",
      "committed": 15,
      "completed": 12,
      "tasks": [
        {
          "issue": 45,
          "points": 3,
          "estimatedHours": 4,
          "actualHours": 5.5,
          "qualityGatePassed": true
        }
      ]
    }
  ],
  "aggregates": {
    "averageVelocity": 11.5,
    "averageAccuracy": 0.78,
    "qualityGatePassRate": 0.92
  }
}
```

## Visualization

Metrics displayed via:
- `/agile:metrics` command
- `/agile:status` dashboard
- `/agile:retrospective` analysis

## Integration

Triggered by:
- `execute-sprint-flow` (on task complete)
- `/agile:sprint-planning` (sprint start)
- `/agile:retrospective` (sprint end)
- `post-merge` hook (on PR merge)
