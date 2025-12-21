# Post-Merge Hooks

Scripts in this directory run after successful PR merges.

## Hooks

### update-metrics.sh
Updates sprint velocity and metrics after each merge.

**Triggers:** After `git merge` or PR merge

**Actions:**
- Detects merged PR number
- Signals Claude to update metrics on next sync
- Logs merge event

## Configuration

Hooks are triggered by git post-merge hook. To enable:

```bash
# In .git/hooks/post-merge
#!/bin/bash
for hook in hooks/post-merge/*.sh; do
    [ -x "$hook" ] && "$hook"
done
```
