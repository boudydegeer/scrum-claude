#!/usr/bin/env bash
set -euo pipefail

RECENT_COMMITS=$(git log --since='24 hours ago' --oneline --all 2>/dev/null | head -20 || echo "N/A")
CURRENT_BRANCH=$(git branch --show-current 2>/dev/null || echo "N/A")
GIT_STATUS=$(git status --short 2>/dev/null || echo "N/A")
OPEN_ISSUES=$(command -v gh &> /dev/null && gh issue list --limit 5 2>/dev/null || echo "N/A")

cat <<EOF
{
  "hookSpecificOutput": {
    "hookEventName": "SessionStart",
    "additionalContext": "# Daily Context\n\n## Recent Commits\n$RECENT_COMMITS\n\n## Current Branch\n$CURRENT_BRANCH\n\n## Pending Work\n$GIT_STATUS\n\n## Open Issues\n$OPEN_ISSUES"
  }
}
EOF

exit 0
