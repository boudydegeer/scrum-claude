#!/usr/bin/env bash
set -euo pipefail

INPUT=$(cat)
FILE_PATH=$(echo "$INPUT" | jq -r '.tool_input.file_path // empty')

if [ -z "$FILE_PATH" ]; then
  exit 0
fi

case "$FILE_PATH" in
  *.ts|*.tsx|*.js|*.jsx|*.json)
    if command -v prettier &> /dev/null; then
      prettier --write "$FILE_PATH" 2>&1
      echo "Formatted with Prettier: $FILE_PATH"
    fi
    ;;
  *.py)
    if command -v black &> /dev/null; then
      black "$FILE_PATH" 2>&1
      echo "Formatted with Black: $FILE_PATH"
    fi
    ;;
esac

exit 0
