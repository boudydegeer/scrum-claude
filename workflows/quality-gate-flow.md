# Quality Gate Flow

Automated validation pipeline that runs before any code merge. Ensures all code meets project quality standards.

## Overview

The quality gate is the gatekeeper between development and integration. No code merges without passing all checks (unless explicitly overridden with approval).

## Pipeline Stages

```
┌─────────┐   ┌──────────┐   ┌────────┐   ┌───────┐   ┌──────────┐
│  Tests  │ → │ Coverage │ → │  Lint  │ → │ Types │ → │ Security │
└─────────┘   └──────────┘   └────────┘   └───────┘   └──────────┘
     │             │              │            │            │
     ▼             ▼              ▼            ▼            ▼
  PASS/FAIL    PASS/FAIL      PASS/FAIL   PASS/FAIL    PASS/FAIL
     │             │              │            │            │
     └─────────────┴──────────────┴────────────┴────────────┘
                                  │
                                  ▼
                         ┌───────────────┐
                         │   AGGREGATE   │
                         │    RESULT     │
                         └───────────────┘
                                  │
                    ┌─────────────┴─────────────┐
                    ▼                           ▼
              ┌──────────┐               ┌──────────┐
              │ ALL PASS │               │ ANY FAIL │
              └──────────┘               └──────────┘
                    │                           │
                    ▼                           ▼
              ┌──────────┐               ┌──────────────┐
              │  MERGE   │               │ BLOCK MERGE  │
              │ APPROVED │               │ + FIX HINTS  │
              └──────────┘               └──────────────┘
```

## Stage Details

### 1. Tests
```bash
# Detect test runner and execute
npm test              # Node.js
pytest                # Python
go test ./...         # Go
cargo test            # Rust
```

**Pass:** All tests pass
**Fail:** Any test fails

### 2. Coverage
```bash
# Generate coverage report
npm run test:coverage
# OR
pytest --cov --cov-report=term
```

**Pass:** Coverage >= threshold (default: 80%)
**Fail:** Coverage < threshold

### 3. Lint
```bash
# Run linter
npm run lint          # ESLint
ruff check .          # Python
golangci-lint run     # Go
```

**Pass:** No errors
**Warn:** Only warnings
**Fail:** Errors present

**Auto-fix attempt:**
```bash
npm run lint -- --fix
ruff check . --fix
```

### 4. Type Check
```bash
# Static type analysis
npm run typecheck     # TypeScript
mypy .                # Python
go vet ./...          # Go
```

**Pass:** No type errors
**Fail:** Type errors found

### 5. Security Scan
```bash
# Vulnerability scan
npm audit             # Node.js
safety check          # Python
gosec ./...           # Go
cargo audit           # Rust
```

**Pass:** No high/critical vulnerabilities
**Warn:** Low/medium vulnerabilities
**Fail:** High/critical vulnerabilities

## Configuration

In `.scrum-claude.json`:

```json
{
  "qualityGates": {
    "minCoverage": 80,
    "maxComplexity": 10,
    "requiredChecks": ["tests", "lint", "types", "security"],
    "allowWarnings": true,
    "autoFix": true,
    "securityThreshold": "high"
  }
}
```

## Result Aggregation

```
OVERALL = PASS if:
  - All required checks pass
  - OR: Only warnings AND allowWarnings=true

OVERALL = FAIL if:
  - Any required check fails
  - AND: autoFix didn't resolve it
```

## Failure Recovery

### Automatic Recovery
1. Lint errors → Try `--fix` flag
2. Coverage low → Suggest files needing tests
3. Type errors → Show specific lines

### Manual Recovery
1. Show detailed failure report
2. Provide fix suggestions
3. If unrecoverable → Request override approval

## Override Flow

When quality gate fails and cannot be auto-fixed:

```
1. Display failure details
2. Use approval-request skill (type: override)
3. If approved:
   - Log override with reason
   - Allow merge
   - Add "quality-override" label to PR
4. If rejected:
   - Block merge
   - Task returns to "In Progress"
```

## Integration

Called by:
- `execute-task` skill (after implementation)
- `execute-sprint-flow` (before merge)
- `/agile:execute` command

Reports to:
- PR comments with results
- Sprint metrics
