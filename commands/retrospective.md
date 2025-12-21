---
allowed-tools: Read, Bash(git:*)
description: Generate sprint retrospective insights
argument-hint: [sprint-number]
---

# Sprint Retrospective: Sprint $ARGUMENTS

## Data Collection

### Metrics
!`source "$CLAUDE_PLUGIN_ROOT/scripts/config.sh"; DAYS=$(get_sprint_duration); git log --since="$DAYS days ago" --oneline --all | wc -l` commits
!`source "$CLAUDE_PLUGIN_ROOT/scripts/config.sh"; DAYS=$(get_sprint_duration); git log --since="$DAYS days ago" --author="$(git config user.name)" --oneline | wc -l` my commits

### What Went Well :tada:
- Analyze positive outcomes
- Successful deliveries
- Team achievements

### What Didn't Go Well :disappointed:
- Missed deadlines
- Bugs introduced
- Technical debt accumulated

### Action Items :dart:
- Concrete improvements
- Process changes
- Tool adoption

### Insights
- Velocity trend
- Code quality metrics
- Test coverage changes

---

## Documentation and Synchronization

When the retrospective finishes, the system automatically:

### MD File
Generates a permanent document at `{docsPath}/sprint-{N}-retro.md` containing:
- Sprint metrics
- What went well / What didn't go well
- Root cause analysis
- Action items with links to issues
- Notes from each participating agent

### GitHub Board (optional)
If a `boardId` is configured in settings, syncs with a dedicated GitHub Project board for retrospectives, enabling:
- Visual tracking of retrospective history
- Tracking of completed action items
- Sentiment metrics per sprint

### Configuration
In `.scrum-claude.json`:
```json
{
  "retrospective": {
    "boardId": "PVT_xxxx",
    "docsPath": "docs/retrospectives"
  }
}
```

### First Run
If there is no configuration, the system will prompt at the end of the first retrospective asking if you want to configure it.
