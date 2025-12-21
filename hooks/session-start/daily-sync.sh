#!/bin/bash
# Daily Sync Hook - Runs when Claude Code session starts
# Shows sprint status and pending events

echo "🔄 Scrum-Claude Daily Sync"
echo "=========================="
echo ""

# Check if .scrum-claude.json exists
if [ ! -f ".scrum-claude.json" ]; then
    echo "⚠️  GitHub Projects not configured. Run /agile:setup to get started."
    exit 0
fi

# Display reminder to check status
echo "📋 Quick Actions:"
echo "   • /agile:status  - View sprint dashboard"
echo "   • /agile:sync    - Force sync with GitHub"
echo "   • /agile:execute - Start working on tasks"
echo ""
echo "💡 Tip: The MCP server syncs automatically every 30 seconds."
echo ""
