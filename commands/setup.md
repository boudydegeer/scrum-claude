---
allowed-tools: Read, Write, Bash(gh:*), Bash(git remote get-url origin), Bash(mkdir:*), Bash(test:*), AskUserQuestion
description: Interactive setup wizard to configure scrum-claude with GitHub Projects or local file backend
---

# Scrum Claude Setup Wizard

This wizard configures scrum-claude to work with your project using either GitHub Projects or local file storage.

## Visual Header

Display this header at the start:

```
╭─────────────────────────────────────────╮
│  Scrum Claude Setup                     │
╰─────────────────────────────────────────╯
```

---

## Step 0: Check for Migration

Before anything else, check if there's an old configuration to migrate.

Check if `.scrum-claude.json` exists but `.scrum-claude/config.yaml` does not.

### If migration needed:
Display:
```
⚠ Configuracion antigua detectada (.scrum-claude.json)

  Se recomienda migrar a la nueva estructura:
  .scrum-claude/
  ├── config.yaml
  └── state.yaml

  ¿Quieres migrar ahora? (s/n):
```

Use AskUserQuestion to get the choice.

If "s" or "si":
1. Read `.scrum-claude.json`
2. Create `.scrum-claude/` directory
3. Convert JSON config to YAML format and write to `.scrum-claude/config.yaml`
4. Create initial `.scrum-claude/state.yaml`
5. Display: `✓ Migracion completada`
6. Continue to Step 1

If "n" or "no":
Display: `→ Usando configuracion existente. Ejecuta /agile:setup cuando quieras migrar.`
Skip to final message with existing config.

---

## Step 1/5: Select Backend

Display:
```
Paso 1/5: Selecciona el backend...

¿Como quieres gestionar las tareas?

[1] GitHub Projects (Recomendado)
    → Sincroniza con tu board de GitHub
    → Requiere: gh CLI autenticado

[2] Archivos locales
    → Todo se guarda en .scrum-claude/
    → No requiere GitHub
    → Ideal para proyectos pequeños u offline

Selecciona (1/2):
```

Use AskUserQuestion to get the selection.

### If "1" or "github":
Set backend = "github"
Continue to Step 2 (GitHub Authentication)

### If "2" or "local":
Set backend = "local"
Skip to Step LOCAL SETUP

---

## Step 2/5: Verify Authentication (GitHub Only)

Display: `Paso 2/5: Verificando autenticacion...`

Run:
```bash
gh auth status
```

### If authenticated:
Display: `✓ GitHub CLI autenticado como @<username>`

### If NOT authenticated:
Display error and STOP:
```
✗ No autenticado en GitHub CLI

  Ejecuta: gh auth login
  Luego vuelve a correr /agile:setup
```

---

## Step 3/5: Detect Project (GitHub Only)

Display: `Paso 3/5: Detectando proyecto...`

### Auto-detect owner from git remote

Run:
```bash
git remote get-url origin
```

Parse the owner from the URL:
- `git@github.com:OWNER/repo.git` → extract `OWNER`
- `https://github.com/OWNER/repo.git` → extract `OWNER`
- `https://github.com/OWNER/repo` → extract `OWNER`

### If owner detected:
Display: `✓ Detectado owner: <owner> (desde git remote)`

Determine ownerType:
- If owner starts with uppercase or contains org-like pattern → try as organization first
- Otherwise → try as user first

### If owner NOT detected:
Display:
```
⚠ No se pudo detectar owner desde git remote

  ¿Es un proyecto personal o de organizacion?
  [1] Personal (tu usuario)
  [2] Organizacion (especificar nombre)
```

Use AskUserQuestion to get the choice.

If choice is 1: Run `gh api user --jq '.login'` to get username
If choice is 2: Use AskUserQuestion to ask for organization name

### Fetch projects

Run:
```bash
gh project list --owner <owner> --format json
```

### If 0 projects found:
Display error and STOP:
```
✗ No se encontraron proyectos para @<owner>

  Crea un proyecto en: https://github.com/users/<owner>/projects/new
  (o https://github.com/orgs/<owner>/projects/new para organizaciones)

  Luego vuelve a correr /agile:setup
```

### If 1 project found:
Display:
```
✓ Encontrado 1 proyecto: "<project-title>"
  → Usando proyecto #<number>
```

Auto-select this project.

### If 2+ projects found:
Display:
```
⚠ Encontrados <count> proyectos:

  [1] <title-1> (#<number-1>)
  [2] <title-2> (#<number-2>)
  [3] <title-3> (#<number-3>)
  ...

  ¿Cual proyecto quieres usar? (numero):
```

Use AskUserQuestion to get the selection number.

---

## Step 4/5: Configure Fields (GitHub Only)

Display: `Paso 4/5: Configurando campos...`

### Fetch project fields

Run:
```bash
gh project field-list <project-number> --owner <owner> --format json
```

### Auto-detect fields by name (case-insensitive)

| Config Field | Search Terms |
|--------------|--------------|
| status | "status" |
| sprint | "sprint", "iteration" |
| priority | "priority" |
| estimate | "estimate", "points", "story points" |

Match field names containing these terms (case-insensitive).

Display detected fields:
```
✓ Detectados campos automaticamente:
  • Status: "<detected-status-field>"
  • Sprint: "<detected-sprint-field>"
  • Priority: "<detected-priority-field>"
  • Estimate: "<detected-estimate-field>"
```

For any field NOT detected, display with warning:
```
  ⚠ Sprint: no detectado (opcional)
```

### Auto-map statuses by fuzzy matching

Get the Status field options from the field-list response.

Map status options using these search terms (case-insensitive, partial match):

| Config Status | Search Terms |
|---------------|--------------|
| backlog | "backlog" |
| todo | "todo", "to do", "ready" |
| inProgress | "progress", "doing", "working" |
| inReview | "review", "testing", "qa" |
| done | "done", "complete", "closed" |

Display proposed mapping:
```
✓ Mapeo de statuses propuesto:
  • backlog    → "<matched-status>"
  • todo       → "<matched-status>"
  • inProgress → "<matched-status>"
  • inReview   → "<matched-status>"
  • done       → "<matched-status>"
```

For any status NOT matched:
```
  ⚠ inReview   → ? (no detectado)
```

### Ask for confirmation

Use AskUserQuestion:
```
¿Este mapeo es correcto? (s/n):
```

### If user says "n" or "no":
For each status that needs remapping, show available options and ask:

```
Opciones disponibles: "<opt1>", "<opt2>", "<opt3>", ...

¿Cual corresponde a "backlog"?:
```

Use AskUserQuestion for each.

### If any status couldn't be auto-mapped:

```
⚠ No pude mapear automaticamente estos statuses:
   • inReview → ?

  Opciones disponibles: "<opt1>", "<opt2>", "<opt3>"
  ¿Cual corresponde a "In Review"?:
```

Use AskUserQuestion for each unmapped status.

---

## Step 5/5: Save Configuration (GitHub)

Display: `Paso 5/5: Guardando configuracion...`

### Create directory structure

```bash
mkdir -p .scrum-claude
```

### Generate configuration object (YAML format)

Build the configuration with detected values and defaults:

```yaml
# Scrum Claude Configuration
# Generated by /agile:setup

version: "2.0"
backend: github

github:
  project:
    number: <detected-number>
    owner: "<detected-owner>"
    ownerType: <user|organization>
  fields:
    status: "<detected-or-default>"
    sprint: "<detected-or-null>"
    priority: "<detected-or-null>"
    estimate: "<detected-or-null>"
  statuses:
    backlog: "<mapped-status>"
    todo: "<mapped-status>"
    inProgress: "<mapped-status>"
    inReview: "<mapped-status>"
    done: "<mapped-status>"

workflow:
  statuses:
    - name: Backlog
      transitions: [Todo]
    - name: Todo
      transitions: [In Progress, Backlog]
    - name: In Progress
      transitions: [In Review, Blocked, Todo]
    - name: In Review
      transitions: [Done, In Progress]
    - name: Blocked
      transitions: [In Progress, Todo]
    - name: Done
      transitions: []

sprint:
  durationDays: 14
  currentNumber: 1

estimation:
  scale: fibonacci
  varianceThreshold: 2
  values:
    1: "< 1 hour"
    2: "1-2 hours"
    3: "2-4 hours"
    5: "4-8 hours (half day)"
    8: "1-2 days"
    13: "2-3 days"
    21: "1 week"

qualityGates:
  minCoverage: 80
  maxComplexity: 10
  requiredChecks:
    - tests
    - lint
    - types
    - security
  autoFix: true
  securityThreshold: high

execution:
  itemFetchLimit: 100
  maxRetries: 3
  testTimeoutSeconds: 300

blockers:
  autoEscalateAfterHours: 4
  checkIntervalMinutes: 30
  impactThresholdPoints: 5

approvals:
  timeouts:
    design: 24h
    merge: 4h
    security: 1h
    deploy: 30m

mcp:
  pollIntervalSeconds: 30
  eventRetentionCount: 100
  velocityHistorySize: 10

retrospective:
  docsPath: docs/retrospectives

specWriter:
  enabled: true
  requireApproval: true
  analyzeCodebase: true
```

### Write configuration file

Write to `.scrum-claude/config.yaml` in project root.

Display: `✓ Creado .scrum-claude/config.yaml`

### Create initial state file

Write to `.scrum-claude/state.yaml`:

```yaml
# Scrum Claude State
# Auto-managed by scrum-claude

currentSprint: 1
sprintPhase: planning

ceremonies:
  refinement: pending
  planning: pending
  daily: pending
  review: pending
  retrospective: pending

events: []
velocity: []
```

Display: `✓ Creado .scrum-claude/state.yaml`

### Verify setup

Run a quick test:
```bash
gh project item-list <number> --owner <owner> --limit 1 --format json
```

If successful, display success box:
```
╭─────────────────────────────────────────╮
│  ✓ Setup completado                     │
╰─────────────────────────────────────────╯
```

Continue to Advanced Options.

---

## LOCAL SETUP: Create Local Backend

Display: `Configurando backend local...`

### Create directory structure

```bash
mkdir -p .scrum-claude/issues
mkdir -p .scrum-claude/sprints
```

Display:
```
✓ Estructura creada:
  .scrum-claude/
  ├── config.yaml
  ├── state.yaml
  ├── issues/
  └── sprints/
```

### Generate local configuration (YAML format)

Write to `.scrum-claude/config.yaml`:

```yaml
# Scrum Claude Configuration
# Generated by /agile:setup

version: "2.0"
backend: local

local:
  path: .scrum-claude
  issuesDir: issues
  sprintsDir: sprints

workflow:
  statuses:
    - name: Backlog
      transitions: [Todo]
    - name: Todo
      transitions: [In Progress, Backlog]
    - name: In Progress
      transitions: [In Review, Blocked, Todo]
    - name: In Review
      transitions: [Done, In Progress]
    - name: Blocked
      transitions: [In Progress, Todo]
    - name: Done
      transitions: []

sprint:
  durationDays: 14
  currentNumber: 1

estimation:
  scale: fibonacci
  varianceThreshold: 2
  values:
    1: "< 1 hour"
    2: "1-2 hours"
    3: "2-4 hours"
    5: "4-8 hours (half day)"
    8: "1-2 days"
    13: "2-3 days"
    21: "1 week"

qualityGates:
  minCoverage: 80
  maxComplexity: 10
  requiredChecks:
    - tests
    - lint
    - types
    - security
  autoFix: true
  securityThreshold: high

execution:
  itemFetchLimit: 100
  maxRetries: 3
  testTimeoutSeconds: 300

blockers:
  autoEscalateAfterHours: 4
  checkIntervalMinutes: 30
  impactThresholdPoints: 5

approvals:
  timeouts:
    design: 24h
    merge: 4h
    security: 1h
    deploy: 30m

mcp:
  pollIntervalSeconds: 30
  eventRetentionCount: 100
  velocityHistorySize: 10

retrospective:
  docsPath: docs/retrospectives

specWriter:
  enabled: true
  requireApproval: true
  analyzeCodebase: true
```

Display: `✓ Creado .scrum-claude/config.yaml`

### Generate initial state file

Write to `.scrum-claude/state.yaml`:

```yaml
# Scrum Claude State
# Auto-managed by scrum-claude

currentSprint: 1
sprintPhase: planning

ceremonies:
  refinement: pending
  planning: pending
  daily: pending
  review: pending
  retrospective: pending

events: []
velocity: []

# Local backend specific
nextIssueId: 1
```

Display: `✓ Creado .scrum-claude/state.yaml`

### Update .gitignore

Check if `.scrum-claude/board.yaml` is in `.gitignore`. If not, append:

```
# Scrum Claude local state (optional - uncomment if you don't want to track)
# .scrum-claude/state.yaml
# .scrum-claude/board.yaml
```

Display: `✓ Actualizado .gitignore`

### Display success

```
╭─────────────────────────────────────────╮
│  ✓ Setup local completado               │
╰─────────────────────────────────────────╯

Backend: Archivos locales
Ubicacion: .scrum-claude/
```

Continue to Advanced Options.

---

## Advanced Options (Optional)

Use AskUserQuestion:
```
¿Quieres personalizar opciones avanzadas? (s/n):
```

### If user says "n" or "no":
Skip to final message.

### If user says "s" or "si":
Show 5 groups of 3 options each. For each option, show current default and allow Enter to keep it.

---

### Group 1/5: Sprint

```
Grupo 1/5: Sprint
─────────────────

  [1] Duracion del sprint en dias (default: 14):
  [2] Numero de sprint actual (default: 1):
  [3] Escala de estimacion (default: fibonacci):
      Opciones: fibonacci, linear, tshirt

Presiona Enter para mantener defaults, o ingresa valores:
```

Use AskUserQuestion for each option. Empty response = keep default.

---

### Group 2/5: Quality

```
Grupo 2/5: Calidad
──────────────────

  [1] Cobertura minima de tests % (default: 80):
  [2] Complejidad maxima (default: 10):
  [3] Auto-fix linting s/n (default: s):

Presiona Enter para mantener defaults, o ingresa valores:
```

---

### Group 3/5: Checks

```
Grupo 3/5: Checks
─────────────────

  [1] Checks requeridos (default: tests,lint,types,security):
  [2] Umbral de seguridad low/medium/high (default: high):
  [3] Timeout de tests en segundos (default: 300):

Presiona Enter para mantener defaults, o ingresa valores:
```

---

### Group 4/5: Blockers

```
Grupo 4/5: Blockers
───────────────────

  [1] Auto-escalar despues de horas (default: 4):
  [2] Intervalo de verificacion en minutos (default: 30):
  [3] Umbral de impacto en puntos (default: 5):

Presiona Enter para mantener defaults, o ingresa valores:
```

---

### Group 5/5: Specs

```
Grupo 5/5: Spec Writer
──────────────────────

  [1] Spec Writer habilitado s/n (default: s):
  [2] Requiere aprobacion s/n (default: s):
  [3] Analizar codebase s/n (default: s):

Presiona Enter para mantener defaults, o ingresa valores:
```

---

After all groups, update the configuration file with any changed values.

Display: `✓ Configuracion avanzada guardada`

---

## Final Message

### For GitHub backend:
Display:
```
╭─────────────────────────────────────────╮
│  Proyecto: <project-name> (#<number>)   │
│  Owner: <owner>                         │
│  Backend: GitHub Projects               │
╰─────────────────────────────────────────╯

Comandos disponibles:
  /agile:sprint-planning  - Planificar un sprint
  /agile:daily-standup    - Reporte de standup diario
  /agile:refinement       - Refinar items del backlog

Comienza con /agile:refinement para preparar tareas.
```

### For Local backend:
Display:
```
╭─────────────────────────────────────────╮
│  Backend: Archivos locales              │
│  Ubicacion: .scrum-claude/              │
╰─────────────────────────────────────────╯

Comandos disponibles:
  /agile:sprint-planning  - Planificar un sprint
  /agile:daily-standup    - Reporte de standup diario
  /agile:refinement       - Refinar items del backlog
  /agile:brainstorm       - Crear nuevas tareas

Comienza con /agile:brainstorm para crear tu primera tarea.
```

---

## Error Reference

### Authentication Error (GitHub only)
```
Paso 2/5: Verificando autenticacion...
✗ No autenticado en GitHub CLI

  Ejecuta: gh auth login
  Luego vuelve a correr /agile:setup
```

### No Projects Error (GitHub only)
```
Paso 3/5: Detectando proyecto...
✗ No se encontraron proyectos para @<owner>

  Crea un proyecto en: https://github.com/users/<owner>/projects/new
  Luego vuelve a correr /agile:setup
```

### Git Remote Error (GitHub only)
```
Paso 3/5: Detectando proyecto...
⚠ No se pudo detectar owner desde git remote

  ¿Es un proyecto personal o de organizacion?
  [1] Personal (tu usuario)
  [2] Organizacion (especificar nombre)
```

### Unmapped Status Warning (GitHub only)
```
⚠ No pude mapear automaticamente estos statuses:
   • inReview → ?

  Opciones disponibles: "QA", "Blocked", "Deployed"
  ¿Cual corresponde a "In Review"?:
```

### GitHub API Error
```
✗ Error al acceder a GitHub Projects

  Verifica que:
  1. Tienes permisos de lectura en el proyecto
  2. El proyecto existe y es accesible
  3. Tu token tiene los scopes necesarios (project)

  Ejecuta: gh auth refresh -s project
  Luego vuelve a correr /agile:setup
```

### Directory Creation Error (Local)
```
✗ Error al crear estructura de directorios

  Verifica que:
  1. Tienes permisos de escritura en el directorio
  2. No existe un archivo llamado .scrum-claude

  Luego vuelve a correr /agile:setup
```
