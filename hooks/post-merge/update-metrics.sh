#!/bin/bash
# Update Metrics Hook - Runs after successful PR merge
# Updates velocity and sprint metrics

echo "📊 Updating sprint metrics..."

# Check if metrics file exists
METRICS_FILE=".scrum-claude-metrics.json"
if [ ! -f "$METRICS_FILE" ]; then
    echo "{\"sprints\": [], \"aggregates\": {}}" > "$METRICS_FILE"
fi

# Get the merged PR info from git
COMMIT_MSG=$(git log -1 --pretty=%B)
PR_NUMBER=$(echo "$COMMIT_MSG" | grep -oE '#[0-9]+' | head -1 | tr -d '#')

if [ -n "$PR_NUMBER" ]; then
    echo "✅ PR #$PR_NUMBER merged"
    echo "📈 Metrics will be updated by Claude on next sync"
else
    echo "ℹ️  No PR number found in commit message"
fi

# Remind about velocity tracking
echo ""
echo "💡 Remember: Run /agile:metrics to see updated stats"
