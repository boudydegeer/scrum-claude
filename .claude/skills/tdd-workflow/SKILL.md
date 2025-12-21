---
name: TDD Workflow
description: Test-Driven Development workflow. Use when implementing new features or fixing bugs. Enforces red-green-refactor cycle.
allowed-tools: Read, Write, Edit, Bash
---

# Test-Driven Development Workflow

## Core Principle
Never write production code without a failing test first.

## The Red-Green-Refactor Cycle

### 1. RED - Write a Failing Test
1. Understand the requirement
2. Write the smallest possible test
3. Run it - it MUST fail
4. Failure confirms test is working

### 2. GREEN - Make it Pass
1. Write MINIMAL code to pass the test
2. No premature optimization
3. No extra features
4. Just make the test green

### 3. REFACTOR - Clean Up
1. Test is passing - safe to refactor
2. Improve code quality
3. Remove duplication
4. Better naming
5. Run tests frequently

## Implementation Checklist
- [ ] RED: Test written and failing
- [ ] GREEN: Minimal code to pass
- [ ] REFACTOR: Code improved while tests pass
- [ ] COMMIT: Changes committed

## When to Use
- New feature implementation
- Bug fixes
- Refactoring existing code
- Adding edge case handling
