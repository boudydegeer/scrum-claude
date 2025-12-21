#!/usr/bin/env bash
set -euo pipefail

ISSUES=()

if ! git diff --quiet 2>/dev/null || ! git diff --cached --quiet 2>/dev/null; then
  ISSUES+=("You have uncommitted changes. Consider committing or stashing them.")
fi

CHANGED_FILES=$(git diff --name-only HEAD 2>/dev/null || echo "")
if [ -n "$CHANGED_FILES" ]; then
  TODO_COUNT=$(echo "$CHANGED_FILES" | xargs grep -l "TODO\|FIXME" 2>/dev/null | wc -l || echo "0")
  if [ "$TODO_COUNT" -gt 0 ]; then
    ISSUES+=("$TODO_COUNT file(s) contain TODO/FIXME comments.")
  fi
fi

if [ ${#ISSUES[@]} -gt 0 ]; then
  echo "Quality Gate Issues:" >&2
  for issue in "${ISSUES[@]}"; do
    echo "  * $issue" >&2
  done
  cat <<EOF
{
  "decision": "block",
  "reason": "Quality gates not met. Please address the issues above."
}
EOF
  exit 0
fi

echo "All quality gates passed"
exit 0
