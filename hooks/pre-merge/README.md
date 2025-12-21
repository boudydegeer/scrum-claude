# Pre-Merge Hooks

Scripts that run before PR merges to enforce quality standards.

## Hooks

### quality-gate.sh

Enforces quality standards before any merge:

1. **Tests** - All tests must pass
2. **Linting** - No lint errors (auto-fixes if possible)
3. **Type Check** - No TypeScript errors (if applicable)
4. **Security** - No high/critical vulnerabilities

## Configuration

To enable as git hook:

```bash
# .git/hooks/pre-push
#!/bin/bash
./hooks/pre-merge/quality-gate.sh
```

Or configure in CI/CD pipeline.

## Bypass

For emergencies, bypass with explicit approval:
```bash
/agile:execute --skip-quality-gate --reason "hotfix"
```

All bypasses are logged.
