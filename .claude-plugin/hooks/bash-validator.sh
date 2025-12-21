#!/usr/bin/env bash
set -euo pipefail

INPUT=$(cat)
COMMAND=$(echo "$INPUT" | jq -r '.tool_input.command // empty')

ISSUES=()

if echo "$COMMAND" | grep -qE '\bgrep\b' && ! echo "$COMMAND" | grep -q '|'; then
  ISSUES+=("Use 'rg' (ripgrep) instead of 'grep' for better performance")
fi

if echo "$COMMAND" | grep -qE '\bfind\s+.*-name\b'; then
  ISSUES+=("Use 'rg --files | rg pattern' instead of 'find -name' for better performance")
fi

if echo "$COMMAND" | grep -qE 'rm\s+-rf.*/(node_modules|dist|build)'; then
  ISSUES+=("DANGER: Avoid 'rm -rf' on important directories")
fi

if [ ${#ISSUES[@]} -gt 0 ]; then
  for issue in "${ISSUES[@]}"; do
    echo "* $issue" >&2
  done
  exit 2
fi

exit 0
