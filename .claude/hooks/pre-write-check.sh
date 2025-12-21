#!/usr/bin/env bash
set -euo pipefail

INPUT=$(cat)
FILE_PATH=$(echo "$INPUT" | jq -r '.tool_input.file_path // empty')

if [ -z "$FILE_PATH" ]; then
  exit 0
fi

PROTECTED_PATTERNS=(
  "\.env$"
  "\.env\.production$"
  "private.*key"
  "credentials\.json"
)

for pattern in "${PROTECTED_PATTERNS[@]}"; do
  if echo "$FILE_PATH" | grep -qE "$pattern"; then
    echo "ERROR: Attempting to modify protected file: $FILE_PATH" >&2
    echo "Protected files should not be edited directly." >&2
    exit 2
  fi
done

exit 0
