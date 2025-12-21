---
allowed-tools: Read, Bash(git:*), Bash(gh:*)
description: Generate daily standup report with GitHub Projects board status and git activity
---

# Daily Standup Report

## Prerequisites

Check configuration:
!`cat .scrum-claude.json 2>/dev/null || echo "ERROR: Run /agile:setup first"`

## Gather Data

### GitHub Project Status
```bash
CONFIG=$(cat .scrum-claude.json)
PROJECT_NUM=$(echo "$CONFIG" | jq -r '.github.project.number')
OWNER=$(echo "$CONFIG" | jq -r '.github.project.owner')

# Get all project items
gh project item-list $PROJECT_NUM --owner "$OWNER" --format json --limit 100
```

### Git Activity
```bash
# Recent commits (last 24 hours)
git log --since='24 hours ago' --oneline --all

# Current branch
git branch --show-current

# Working directory status
git status --short
```

### Open PRs
```bash
gh pr list --state open --limit 10
```

## Categorize Items by Status

Group project items:

- **Done (last 24h)**: Items moved to Done since yesterday
- **In Review**: Items awaiting QA review
- **In Progress**: Currently being worked on
- **Blocked**: Items with blockers identified
- **Todo**: Ready to start next

## Generate Report

# Daily Standup - [Date]

## 📊 Sprint Status

**Sprint [N]** - Day X of Y

| Status | Count |
|--------|-------|
| Done | X |
| In Review | X |
| In Progress | X |
| Todo | X |

---

## ✅ Yesterday (Completed)

Items moved to Done:
- #XX - [Title]

PRs merged:
- PR #XX - [Title]

Commits:
- X commits by [author]

---

## 🔄 Today (Planned)

**In Progress:**
- #XX - [Title] - [Assignee working on it]

**Next Up (from Todo):**
- #XX - [Title] - Priority: High

---

## ⚠️ Blockers

[If any items are blocked]
- #XX - [Title] - Blocked by: [reason]

[If no blockers]
No blockers identified.

---

## 📈 Sprint Progress

```
[========>          ] 40% complete

Items: 4/10 done
Points: 15/35 done
Days remaining: 6
```

---

## 🔍 Needs Attention

- Items in review for >24h: [list]
- Items in progress for >2 days: [list]
- High priority items not started: [list]

---

**Status:** [On Track 🟢 | At Risk 🟡 | Behind 🔴]

## Reference

See workflow: `/workflows/daily-standup-flow.md`
