#!/bin/bash
# scrum-claude Configuration Helper
# Provides functions to read configuration values from .scrum-claude.json
#
# This script centralizes configuration access for all scrum-claude bash scripts.
# It reads from .scrum-claude.json and provides sensible defaults when the config
# file doesn't exist or when specific values are not set.
#
# Usage:
#   source scripts/config.sh
#   project_number=$(get_project_number)
#   sprint_duration=$(get_sprint_duration)
#
# Or with the generic get_config function:
#   value=$(get_config "github.project.number" "1")

# Configuration file path (relative to project root)
CONFIG_FILE=".scrum-claude.json"

# ============================================================================
# Core Configuration Function
# ============================================================================

# get_config - Retrieve a configuration value by JSON path with fallback default
#
# Arguments:
#   $1 - JSON path using dot notation (e.g., "github.project.number")
#   $2 - Default value to return if path doesn't exist or file is missing
#
# Returns:
#   The configuration value or the default
#
# Example:
#   get_config "github.project.number" "1"
#   get_config "sprint.durationDays" "14"
#
get_config() {
  local path="$1"
  local default="$2"

  # Return default if config file doesn't exist
  if [ ! -f "$CONFIG_FILE" ]; then
    echo "$default"
    return 0
  fi

  # Check if jq is available
  if ! command -v jq &> /dev/null; then
    echo "Warning: jq is required for config parsing" >&2
    echo "$default"
    return 1
  fi

  # Extract value using jq, returning empty string if path doesn't exist
  local value
  value=$(jq -r ".$path // empty" "$CONFIG_FILE" 2>/dev/null)

  # Return value if found, otherwise return default
  echo "${value:-$default}"
}

# ============================================================================
# GitHub Project Settings
# ============================================================================

# Get the GitHub Project number
get_project_number() {
  get_config "github.project.number" "1"
}

# Get the project owner (username or organization)
get_project_owner() {
  get_config "github.project.owner" "@me"
}

# Get the owner type (user or organization)
get_owner_type() {
  get_config "github.project.ownerType" "user"
}

# ============================================================================
# Sprint Configuration
# ============================================================================

# Get sprint duration in days
get_sprint_duration() {
  get_config "sprint.durationDays" "14"
}

# Get current sprint number
get_current_sprint() {
  get_config "sprint.currentNumber" "1"
}

# ============================================================================
# Execution Settings
# ============================================================================

# Get maximum items to fetch from GitHub
get_item_limit() {
  get_config "execution.itemFetchLimit" "100"
}

# Get maximum retry attempts for failed operations
get_max_retries() {
  get_config "execution.maxRetries" "3"
}

# Get test timeout in seconds
get_test_timeout() {
  get_config "execution.testTimeoutSeconds" "300"
}

# ============================================================================
# Estimation Configuration
# ============================================================================

# Get the estimation scale (fibonacci, linear, tshirt)
get_estimation_scale() {
  get_config "estimation.scale" "fibonacci"
}

# Get the variance threshold for estimation consensus
get_variance_threshold() {
  get_config "estimation.varianceThreshold" "2"
}

# ============================================================================
# Quality Gates
# ============================================================================

# Get minimum code coverage percentage
get_min_coverage() {
  get_config "qualityGates.minCoverage" "80"
}

# Get maximum cyclomatic complexity allowed
get_max_complexity() {
  get_config "qualityGates.maxComplexity" "10"
}

# ============================================================================
# Blocker Management
# ============================================================================

# Get hours before automatic escalation
get_escalation_hours() {
  get_config "blockers.autoEscalateAfterHours" "4"
}

# Get blocker check interval in minutes
get_blocker_check_interval() {
  get_config "blockers.checkIntervalMinutes" "30"
}

# ============================================================================
# MCP Server Settings
# ============================================================================

# Get poll interval in seconds for MCP operations
get_poll_interval() {
  get_config "mcp.pollIntervalSeconds" "30"
}

# Get number of events to retain in memory
get_event_retention() {
  get_config "mcp.eventRetentionCount" "100"
}

# ============================================================================
# GitHub Project Status Names
# ============================================================================

# Get the status name for backlog items
get_status_backlog() {
  get_config "github.statuses.backlog" "Backlog"
}

# Get the status name for todo items
get_status_todo() {
  get_config "github.statuses.todo" "Todo"
}

# Get the status name for items in progress
get_status_in_progress() {
  get_config "github.statuses.inProgress" "In Progress"
}

# Get the status name for items in review
get_status_in_review() {
  get_config "github.statuses.inReview" "In Review"
}

# Get the status name for completed items
get_status_done() {
  get_config "github.statuses.done" "Done"
}

# ============================================================================
# GitHub Project Field Names
# ============================================================================

# Get the field name for status
get_field_status() {
  get_config "github.fields.status" "Status"
}

# Get the field name for sprint
get_field_sprint() {
  get_config "github.fields.sprint" "Sprint"
}

# Get the field name for priority
get_field_priority() {
  get_config "github.fields.priority" "Priority"
}

# Get the field name for estimate
get_field_estimate() {
  get_config "github.fields.estimate" "Estimate"
}

# Get the field name for refined flag
get_field_refined() {
  get_config "github.fields.refined" "Refined"
}

# ============================================================================
# Utility Functions
# ============================================================================

# Check if configuration file exists
config_exists() {
  [ -f "$CONFIG_FILE" ]
}

# Print all configuration (for debugging)
print_config() {
  if config_exists; then
    cat "$CONFIG_FILE"
  else
    echo "Configuration file not found: $CONFIG_FILE" >&2
    return 1
  fi
}

# Validate that required dependencies are available
validate_dependencies() {
  local missing=0

  if ! command -v jq &> /dev/null; then
    echo "Error: jq is required but not installed" >&2
    missing=1
  fi

  if ! command -v gh &> /dev/null; then
    echo "Warning: gh CLI is recommended but not installed" >&2
  fi

  return $missing
}
