#!/usr/bin/env bash
set -eo pipefail

# Quality Gate Hook
# Runs at session end to check for uncommitted changes and TODOs

# Initialize issues as empty string (avoid array issues with set -u)
ISSUES=""
ISSUE_COUNT=0

# Check for uncommitted changes
if ! git diff --quiet 2>/dev/null; then
  ISSUES="${ISSUES}* You have unstaged changes. Consider committing or stashing them.\n"
  ISSUE_COUNT=$((ISSUE_COUNT + 1))
fi

if ! git diff --cached --quiet 2>/dev/null; then
  ISSUES="${ISSUES}* You have staged but uncommitted changes.\n"
  ISSUE_COUNT=$((ISSUE_COUNT + 1))
fi

# Check for TODOs in changed files only if there are changes
CHANGED_FILES=$(git diff --name-only HEAD 2>/dev/null || true)
if [ -n "$CHANGED_FILES" ]; then
  TODO_COUNT=$(echo "$CHANGED_FILES" | xargs grep -l "TODO\|FIXME" 2>/dev/null | wc -l | tr -d ' ' || echo "0")
  if [ "$TODO_COUNT" != "0" ] && [ "$TODO_COUNT" -gt 0 ] 2>/dev/null; then
    ISSUES="${ISSUES}* $TODO_COUNT file(s) contain TODO/FIXME comments.\n"
    ISSUE_COUNT=$((ISSUE_COUNT + 1))
  fi
fi

# Output result
if [ "$ISSUE_COUNT" -gt 0 ]; then
  echo "Quality Gate Issues:" >&2
  echo -e "$ISSUES" >&2
  echo '{"decision": "block", "reason": "Quality gates not met."}'
  exit 0
fi

# All good - just exit cleanly without blocking
exit 0
