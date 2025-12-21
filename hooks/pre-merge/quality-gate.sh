#!/bin/bash
# Quality Gate Hook - Runs before PR merge
# Enforces quality standards

set -e

echo "🔍 Running pre-merge quality gate..."
echo "======================================"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

FAILED=0

# Stage 1: Tests
echo ""
echo "📋 Stage 1: Tests"
if npm test 2>/dev/null; then
    echo -e "${GREEN}✅ Tests passed${NC}"
else
    echo -e "${RED}❌ Tests failed${NC}"
    FAILED=1
fi

# Stage 2: Lint
echo ""
echo "📋 Stage 2: Linting"
if npm run lint 2>/dev/null; then
    echo -e "${GREEN}✅ Lint passed${NC}"
else
    echo -e "${YELLOW}⚠️ Lint issues found, attempting auto-fix...${NC}"
    if npm run lint -- --fix 2>/dev/null; then
        echo -e "${GREEN}✅ Lint issues auto-fixed${NC}"
    else
        echo -e "${RED}❌ Lint failed${NC}"
        FAILED=1
    fi
fi

# Stage 3: Type Check (if TypeScript)
echo ""
echo "📋 Stage 3: Type Check"
if [ -f "tsconfig.json" ]; then
    if npm run typecheck 2>/dev/null || npx tsc --noEmit 2>/dev/null; then
        echo -e "${GREEN}✅ Type check passed${NC}"
    else
        echo -e "${RED}❌ Type check failed${NC}"
        FAILED=1
    fi
else
    echo -e "${YELLOW}⏭️ Skipped (no TypeScript)${NC}"
fi

# Stage 4: Security Scan
echo ""
echo "📋 Stage 4: Security Scan"
if npm audit --audit-level=high 2>/dev/null; then
    echo -e "${GREEN}✅ No high/critical vulnerabilities${NC}"
else
    echo -e "${YELLOW}⚠️ Vulnerabilities found (review required)${NC}"
    # Don't fail on security warnings, but log them
fi

# Summary
echo ""
echo "======================================"
if [ $FAILED -eq 0 ]; then
    echo -e "${GREEN}✅ QUALITY GATE PASSED${NC}"
    echo ""
    echo "Ready for merge."
    exit 0
else
    echo -e "${RED}❌ QUALITY GATE FAILED${NC}"
    echo ""
    echo "Fix the issues above before merging."
    echo "Use /agile:execute with --skip-quality-gate for emergency bypass (requires approval)."
    exit 1
fi
