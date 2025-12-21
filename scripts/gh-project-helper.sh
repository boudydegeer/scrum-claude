#!/usr/bin/env bash
set -euo pipefail

# GitHub Projects Helper Script
# Provides utility functions for interacting with GitHub Projects

CONFIG_FILE=".scrum-claude.json"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Load configuration
load_config() {
  if [ ! -f "$CONFIG_FILE" ]; then
    echo -e "${RED}Error: $CONFIG_FILE not found.${NC}" >&2
    echo "Run /agile:setup to configure GitHub Projects integration." >&2
    exit 1
  fi

  PROJECT_NUM=$(jq -r '.github.project.number' "$CONFIG_FILE")
  OWNER=$(jq -r '.github.project.owner' "$CONFIG_FILE")

  if [ "$PROJECT_NUM" == "null" ] || [ "$OWNER" == "null" ]; then
    echo -e "${RED}Error: Invalid configuration in $CONFIG_FILE${NC}" >&2
    exit 1
  fi
}

# Get the project's global ID
get_project_id() {
  load_config
  gh project list --owner "$OWNER" --format json | \
    jq -r ".projects[] | select(.number == $PROJECT_NUM) | .id"
}

# List all project items
get_items() {
  load_config
  gh project item-list "$PROJECT_NUM" --owner "$OWNER" --format json --limit 100
}

# Get items filtered by status
get_items_by_status() {
  local status="$1"
  load_config

  gh project item-list "$PROJECT_NUM" --owner "$OWNER" --format json --limit 100 | \
    jq --arg status "$status" '[.items[] | select(.status == $status)]'
}

# Get project fields
get_fields() {
  load_config
  gh project field-list "$PROJECT_NUM" --owner "$OWNER" --format json
}

# Get a specific field ID by name
get_field_id() {
  local field_name="$1"
  load_config

  gh project field-list "$PROJECT_NUM" --owner "$OWNER" --format json | \
    jq -r --arg name "$field_name" '.fields[] | select(.name == $name) | .id'
}

# Get status option ID
get_status_option_id() {
  local status_name="$1"
  load_config

  gh project field-list "$PROJECT_NUM" --owner "$OWNER" --format json | \
    jq -r --arg status "$status_name" \
      '.fields[] | select(.name == "Status") | .options[] | select(.name == $status) | .id'
}

# Get item ID by issue number
get_item_id_by_issue() {
  local issue_number="$1"
  load_config

  gh project item-list "$PROJECT_NUM" --owner "$OWNER" --format json --limit 100 | \
    jq -r --argjson num "$issue_number" '.items[] | select(.content.number == $num) | .id'
}

# Move an item to a different status
move_item() {
  local issue_number="$1"
  local target_status="$2"

  load_config

  local project_id=$(get_project_id)
  local item_id=$(get_item_id_by_issue "$issue_number")
  local field_id=$(get_field_id "Status")
  local option_id=$(get_status_option_id "$target_status")

  if [ -z "$item_id" ] || [ "$item_id" == "null" ]; then
    echo -e "${RED}Error: Issue #$issue_number not found in project${NC}" >&2
    exit 1
  fi

  if [ -z "$option_id" ] || [ "$option_id" == "null" ]; then
    echo -e "${RED}Error: Status '$target_status' not found in project${NC}" >&2
    exit 1
  fi

  gh project item-edit \
    --id "$item_id" \
    --project-id "$project_id" \
    --field-id "$field_id" \
    --single-select-option-id "$option_id"

  echo -e "${GREEN}Issue #$issue_number moved to '$target_status'${NC}"
}

# Add comment to an issue
comment_issue() {
  local issue_number="$1"
  local comment="$2"

  gh issue comment "$issue_number" --body "$comment"
  echo -e "${GREEN}Comment added to issue #$issue_number${NC}"
}

# Show help
show_help() {
  cat << EOF
GitHub Projects Helper Script

Usage: $0 <command> [arguments]

Commands:
  get-project-id              Get the project's global ID
  get-items                   List all project items
  get-items-by-status <status> Get items filtered by status
  get-fields                  List all project fields
  get-field-id <name>         Get a field's ID by name
  get-status-option-id <name> Get a status option's ID
  get-item-id <issue-number>  Get item ID by issue number
  move-item <issue> <status>  Move an issue to a status
  comment-issue <issue> <msg> Add comment to an issue
  help                        Show this help message

Examples:
  $0 get-items-by-status "In Progress"
  $0 move-item 42 "Done"
  $0 comment-issue 42 "Starting work on this"

EOF
}

# Command dispatch
case "${1:-help}" in
  get-project-id)       get_project_id ;;
  get-items)            get_items ;;
  get-items-by-status)  get_items_by_status "${2:-Todo}" ;;
  get-fields)           get_fields ;;
  get-field-id)         get_field_id "${2:-Status}" ;;
  get-status-option-id) get_status_option_id "${2:-Todo}" ;;
  get-item-id)          get_item_id_by_issue "${2:-1}" ;;
  move-item)            move_item "${2:-1}" "${3:-Todo}" ;;
  comment-issue)        comment_issue "${2:-1}" "${3:-Comment}" ;;
  help|--help|-h)       show_help ;;
  *)
    echo -e "${RED}Unknown command: $1${NC}" >&2
    show_help
    exit 1
    ;;
esac
