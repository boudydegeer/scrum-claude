# Setup Wizard Redesign

## Overview

Redesign of `/agile:setup` command to be more automatic and user-friendly, reducing questions from 7 steps to 4 steps with intelligent auto-detection.

## Goals

- Auto-detect as much as possible from git remote and GitHub Projects
- Only ask questions when truly necessary
- Provide clear progress feedback
- Optional advanced configuration in groups of 3

## New Flow (4 Steps)

### Step 1: Verify Authentication
- Check `gh auth status`
- If not authenticated, show error with instructions to run `gh auth login`

### Step 2: Detect Project
- Extract owner from `git remote get-url origin`
- Fetch projects with `gh project list --owner <owner> --format json`
- If 1 project → use automatically
- If 0 projects → error with link to create one
- If 2+ projects → show numbered list and ask user to choose

### Step 3: Configure Fields
Auto-detect fields by name (case-insensitive):
| Config Field | Search Terms |
|--------------|--------------|
| status | "status" |
| sprint | "sprint", "iteration" |
| priority | "priority" |
| estimate | "estimate", "points", "story points" |

Auto-map statuses by fuzzy matching:
| Config Status | Search Terms |
|---------------|--------------|
| backlog | "backlog" |
| todo | "todo", "to do", "ready" |
| inProgress | "progress", "doing", "working" |
| inReview | "review", "testing", "qa" |
| done | "done", "complete", "closed" |

Show proposed mapping and ask for confirmation (s/n).
If any status can't be mapped, ask only for that specific one.

### Step 4: Save Configuration
- Write `.scrum-claude.json` with detected values + defaults
- Ask "¿Quieres personalizar opciones avanzadas? (s/n)"

## Advanced Options (5 Groups × 3 Options)

Only shown if user opts in. Each group shows 3 options, Enter keeps default.

### Group 1/5: Sprint
1. Sprint duration (default: 14 days)
2. Current sprint number (default: 1)
3. Estimation scale: Fibonacci/Linear/T-shirt (default: Fibonacci)

### Group 2/5: Quality
1. Minimum test coverage (default: 80%)
2. Maximum complexity (default: 10)
3. Auto-fix linting (default: yes)

### Group 3/5: Checks
1. Required checks (default: tests, lint, types, security)
2. Security threshold: low/medium/high (default: high)
3. Test timeout (default: 300 seconds)

### Group 4/5: Blockers
1. Auto-escalate after (default: 4 hours)
2. Check interval (default: 30 minutes)
3. Impact threshold in points (default: 5)

### Group 5/5: Specs
1. Spec Writer enabled (default: yes)
2. Require approval for specs (default: yes)
3. Analyze codebase for specs (default: yes)

## Error Handling

### Not Authenticated
```
Paso 1/4: Verificando autenticación...
✗ No autenticado en GitHub CLI

  Ejecuta: gh auth login
  Luego vuelve a correr /agile:setup
```

### No Projects Found
```
Paso 2/4: Detectando proyecto...
✗ No se encontraron proyectos para @username

  Crea un proyecto en: https://github.com/users/username/projects/new
  Luego vuelve a correr /agile:setup
```

### Cannot Detect Owner
```
Paso 2/4: Detectando proyecto...
⚠ No se pudo detectar owner desde git remote

  ¿Es un proyecto personal o de organización?
  [1] Personal (@username)
  [2] Organización (especificar nombre)
```

### Unmapped Status
```
⚠ No pude mapear automáticamente estos statuses:
   • inReview → ?

  Opciones disponibles: "QA", "Blocked", "Deployed"
  ¿Cuál corresponde a "In Review"?:
```

## Visual Design

```
╭─────────────────────────────────────────╮
│  🚀 Scrum Claude Setup                  │
╰─────────────────────────────────────────╯

Paso 1/4: Verificando autenticación...
✓ GitHub CLI autenticado como @username

Paso 2/4: Detectando proyecto...
✓ Detectado owner: username (desde git remote)
✓ Encontrado 1 proyecto: "Project Name"
  → Usando proyecto #3

Paso 3/4: Configurando campos...
✓ Detectados campos automáticamente:
  • Status: "Status"
  • Sprint: "Sprint"
  • Priority: "Priority"
  • Estimate: "Estimate"

✓ Mapeo de statuses propuesto:
  • backlog    → "Backlog"
  • todo       → "Todo"
  • inProgress → "In Progress"
  • inReview   → "In Review"
  • done       → "Done"

¿Este mapeo es correcto? (s/n): s

Paso 4/4: Guardando configuración...
✓ Creado .scrum-claude.json

╭─────────────────────────────────────────╮
│  ✓ Setup completado                     │
╰─────────────────────────────────────────╯

¿Quieres personalizar opciones avanzadas? (s/n): n

Comandos disponibles:
  /agile:sprint-planning
  /agile:daily-standup
  /agile:refinement
```

## Implementation Notes

- The setup wizard is defined in `/commands/setup.md`
- Use `AskUserQuestion` tool for interactive prompts
- Configuration defaults are in `/scripts/config.js`
- Bash helpers in `/scripts/config.sh`

## Design Decisions

1. **4 steps vs 7**: Reduced by auto-detecting owner and combining field/status detection
2. **Confirm mapping with s/n**: Balance between automation and user control
3. **Advanced options opt-in**: Most users won't need to change defaults
4. **Groups of 3**: Cognitive load management, easier to process
5. **Enter = keep default**: Fast path for users who want defaults
