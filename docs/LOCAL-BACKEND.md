# Guia del Backend Local YAML

Esta guia explica como usar el backend local basado en archivos YAML para gestionar tu proyecto sin necesidad de GitHub Projects.

---

## Tabla de Contenidos

1. [Primeros Pasos](#primeros-pasos)
2. [Gestion de Issues](#gestion-de-issues)
3. [Gestion de Sprints](#gestion-de-sprints)
4. [Estado y Ceremonias](#estado-y-ceremonias)
5. [Ejemplos de Archivos](#ejemplos-de-archivos)
6. [Migracion](#migracion)
7. [Consejos](#consejos)

---

## Primeros Pasos

### Ejecutar el Setup con Backend Local

Para configurar scrum-claude con el backend local, ejecuta:

```
/agile:setup
```

Cuando el wizard pregunte que backend usar, selecciona la opcion 2:

```
Paso 1/5: Selecciona el backend...

[1] GitHub Projects (Recomendado)
[2] Archivos locales         <-- Selecciona esta opcion

Selecciona (1/2): 2
```

### Estructura de Directorios

El setup crea la siguiente estructura:

```
.scrum-claude/
├── config.yaml          # Configuracion del proyecto
├── state.yaml           # Estado del proceso (sprint actual, ceremonias)
├── board.yaml           # Cache del tablero (auto-generado, ignorar en git)
├── issues/              # Directorio de issues
│   ├── 001-mi-primera-tarea.yaml
│   ├── 002-bug-login.yaml
│   └── ...
└── sprints/             # Directorio de sprints
    ├── 001-sprint.yaml
    └── ...
```

### Archivo de Configuracion

El archivo `.scrum-claude/config.yaml` contiene toda la configuracion del proyecto:

```yaml
version: "2.0"
backend: local           # Indica que usamos el backend local

local:
  path: .scrum-claude    # Ruta base de los archivos

workflow:
  statuses:
    Backlog:
      transitions: [Todo]
    Todo:
      transitions: [In Progress, Backlog]
    In Progress:
      transitions: [In Review, Blocked, Todo]
    In Review:
      transitions: [Done, In Progress]
    Blocked:
      transitions: [In Progress, Todo]
    Done:
      transitions: []

sprint:
  durationDays: 14       # Duracion del sprint en dias
```

La seccion `workflow.statuses` define las transiciones validas entre estados. Esto impide mover un issue directamente de "Backlog" a "Done", por ejemplo.

---

## Gestion de Issues

### Como se Almacenan los Issues

Cada issue se guarda como un archivo YAML individual en el directorio `issues/`. El nombre del archivo sigue el formato:

```
{numero:3 digitos}-{slug}.yaml
```

Por ejemplo:
- `001-login-oauth.yaml`
- `002-fix-auth-bug.yaml`
- `015-implementar-notificaciones.yaml`

### Formato del Archivo de Issue

```yaml
number: 1
title: "Implementar login con OAuth"
status: In Progress
assignee: boudydegeer
labels:
  - feature
  - auth
estimate: 5
priority: high
sprint: 1                    # null o "backlog" = en el backlog
createdAt: 2025-12-20T10:00:00Z
updatedAt: 2025-12-22T15:30:00Z
description: |
  Como usuario quiero poder hacer login con Google
  para no tener que recordar otra contraseña.

  ## Criterios de aceptacion
  - [ ] Boton de Google login
  - [ ] Redirect correcto
  - [ ] Guardar sesion
```

### Crear Issues Manualmente

Puedes crear issues de dos formas:

**1. Usando comandos de scrum-claude (recomendado):**

```
/agile:brainstorm
```

**2. Creando el archivo YAML directamente:**

1. Determina el siguiente numero de issue (mira el ultimo archivo en `issues/`)
2. Crea un archivo con el formato correcto, por ejemplo `003-nueva-feature.yaml`:

```yaml
number: 3
title: "Nueva feature"
status: Backlog
labels:
  - feature
estimate: null
priority: medium
sprint: null
createdAt: 2025-12-22T10:00:00Z
updatedAt: 2025-12-22T10:00:00Z
description: |
  Descripcion de la nueva feature.
```

### Mover Issues Entre Estados

**Via scrum-claude:**

El sistema valida automaticamente las transiciones segun el workflow configurado.

**Manualmente:**

Edita el campo `status` en el archivo YAML del issue. Recuerda:

1. Solo puedes mover a estados permitidos segun `workflow.statuses`
2. Actualiza el campo `updatedAt` con la fecha actual
3. Si ejecutas `/agile:sync` despues, el sistema detectara los cambios

Estados disponibles por defecto:
- `Backlog` - Items sin refinar o en espera
- `Todo` - Listos para trabajar
- `In Progress` - En desarrollo
- `In Review` - En revision de codigo
- `Blocked` - Bloqueado
- `Done` - Completado

### Asignar Issues a Sprints

Para asignar un issue a un sprint, modifica el campo `sprint`:

```yaml
sprint: 1     # Asignado al Sprint 1
sprint: 2     # Asignado al Sprint 2
sprint: null  # En el backlog (no asignado)
```

Un issue esta en el backlog si:
- `sprint: null`
- `sprint: backlog`
- El campo `sprint` no existe

---

## Gestion de Sprints

### Formato del Archivo de Sprint

Los sprints se guardan en `sprints/` con el formato `{numero:3 digitos}-sprint.yaml`:

```yaml
number: 1
name: "Sprint 1 - MVP Auth"
startDate: 2025-12-16
endDate: 2025-12-30
goal: "Implementar autenticacion basica"
issues: [1, 3, 5]            # Referencias por numero de issue
```

**Notas importantes:**
- El campo `issues` es opcional - tambien puedes asignar issues modificando el campo `sprint` en cada issue
- El estado del sprint (activo/completado) se deriva de `state.yaml`, no del archivo del sprint

### Iniciar un Nuevo Sprint

**Via scrum-claude:**

```
/agile:sprint-planning
```

**Manualmente:**

1. Crea el archivo del sprint (ej: `002-sprint.yaml`):

```yaml
number: 2
name: "Sprint 2 - Dashboard"
startDate: 2025-12-30
endDate: 2025-01-13
goal: "Construir el dashboard principal"
issues: []
```

2. Actualiza `state.yaml`:

```yaml
currentSprint: 2
sprintPhase: planning
```

3. Asigna issues al sprint cambiando su campo `sprint: 2`

### Cerrar un Sprint

**Via scrum-claude:**

```
/agile:sprint-review
/agile:retrospective
```

**Manualmente:**

1. En `state.yaml`, actualiza:

```yaml
currentSprint: 2        # Prepara el siguiente sprint
sprintPhase: planning

ceremonies:
  sprintReview:
    status: completed
    completedAt: 2025-12-30T15:00:00Z
  sprintRetrospective:
    status: completed
    completedAt: 2025-12-30T16:00:00Z
```

2. Registra la velocidad:

```yaml
velocity:
  - sprintNumber: 1
    pointsCommitted: 21
    pointsCompleted: 18
    startDate: 2025-12-16
    endDate: 2025-12-30
```

3. Los issues no completados se pueden:
   - Mover al backlog (`sprint: null`)
   - Asignar al siguiente sprint (`sprint: 2`)

---

## Estado y Ceremonias

### Entendiendo state.yaml

El archivo `state.yaml` es el centro de control del proceso agile:

```yaml
currentSprint: 1
sprintPhase: execution       # planning | execution | review | retrospective
lastEventId: 42

ceremonies:
  sprintPlanning:
    status: completed
    completedAt: 2025-12-16T10:00:00Z

  dailyStandup:
    status: pending
    lastRun: 2025-12-22T09:00:00Z

  sprintReview:
    status: pending

  sprintRetrospective:
    status: pending

  backlogRefinement:
    status: pending
    lastRun: 2025-12-20T14:00:00Z

  estimation:
    status: pending
    lastRun: 2025-12-18T11:00:00Z

  release:
    status: pending
    version: "1.2.0"
    targetDate: 2025-12-30
    issues: [1, 2, 5]

events: []
velocity: []
```

### Seguimiento de Ceremonias

Cada ceremonia tiene los siguientes campos:

| Campo | Tipo | Descripcion |
|-------|------|-------------|
| `status` | `pending \| in_progress \| completed` | Estado actual |
| `lastRun` | ISO timestamp | Ultima vez que se ejecuto |
| `completedAt` | ISO timestamp | Cuando se completo |
| `scheduledFor` | ISO timestamp | Cuando esta programada |

### Como el LLM Usa el Estado de Ceremonias

El asistente consulta `state.yaml` para:

1. **Saber que ceremonia sigue:** Si `sprintPlanning.status` es `completed` y `dailyStandup.status` es `pending`, sugerira hacer el daily.

2. **Detectar ceremonias atrasadas:** Si `dailyStandup.lastRun` fue hace mas de 24 horas, lo mencionara.

3. **Contextualizar respuestas:** Durante la fase `review`, enfocara las sugerencias en demostraciones y feedback.

4. **Sugerir acciones proactivas:**
   - "El sprint termina en 2 dias, es momento de programar el review"
   - "Hay 5 issues sin estimar antes del siguiente sprint"

### Fases del Sprint

| Fase | Descripcion |
|------|-------------|
| `planning` | Seleccion de items, definicion del goal |
| `execution` | Trabajo activo en los items del sprint |
| `review` | Demostracion de lo completado |
| `retrospective` | Reflexion sobre el proceso |

---

## Ejemplos de Archivos

### config.yaml Completo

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
    Backlog:
      transitions: [Todo]
    Todo:
      transitions: [In Progress, Backlog]
    In Progress:
      transitions: [In Review, Blocked, Todo]
    In Review:
      transitions: [Done, In Progress]
    Blocked:
      transitions: [In Progress, Todo]
    Done:
      transitions: []

sprint:
  durationDays: 14
  currentNumber: 1

estimation:
  scale: fibonacci
  varianceThreshold: 2
  values:
    1: "< 1 hora"
    2: "1-2 horas"
    3: "2-4 horas"
    5: "4-8 horas (medio dia)"
    8: "1-2 dias"
    13: "2-3 dias"
    21: "1 semana"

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

### state.yaml Completo

```yaml
# Scrum Claude State
# Auto-managed by scrum-claude

currentSprint: 1
sprintPhase: execution
lastEventId: 15

ceremonies:
  sprintPlanning:
    status: completed
    completedAt: 2025-12-16T10:00:00Z

  dailyStandup:
    status: pending
    lastRun: 2025-12-22T09:00:00Z

  sprintReview:
    status: pending
    scheduledFor: 2025-12-30T14:00:00Z

  sprintRetrospective:
    status: pending
    scheduledFor: 2025-12-30T15:30:00Z

  backlogRefinement:
    status: completed
    lastRun: 2025-12-20T14:00:00Z
    completedAt: 2025-12-20T15:00:00Z

  estimation:
    status: completed
    lastRun: 2025-12-18T11:00:00Z
    completedAt: 2025-12-18T12:00:00Z

  release:
    status: pending
    version: "1.0.0"
    targetDate: 2025-12-30
    issues: [1, 2, 3]

events:
  - id: local-12
    type: issue_moved
    issueNumber: 1
    issueTitle: "Implementar login"
    fromStatus: Todo
    toStatus: In Progress
    timestamp: 2025-12-22T10:30:00Z
    processed: true

  - id: local-15
    type: issue_created
    issueNumber: 5
    issueTitle: "Agregar tests de integracion"
    toStatus: Backlog
    timestamp: 2025-12-22T14:00:00Z
    processed: false

velocity:
  - sprintNumber: 1
    pointsCommitted: 21
    pointsCompleted: 18
    startDate: 2025-12-16
    endDate: 2025-12-30
```

### Archivo de Issue Completo

**Archivo:** `.scrum-claude/issues/001-login-oauth.yaml`

```yaml
number: 1
title: "Implementar login con OAuth"
status: In Progress
assignee: boudydegeer
labels:
  - feature
  - auth
  - mvp
estimate: 5
priority: high
sprint: 1
createdAt: 2025-12-16T10:00:00Z
updatedAt: 2025-12-22T15:30:00Z
description: |
  ## Historia de Usuario

  Como usuario quiero poder hacer login con mi cuenta de Google
  para no tener que recordar otra contrasenya.

  ## Criterios de Aceptacion

  - [ ] Boton de "Login con Google" en la pagina de login
  - [ ] Redirect correcto despues de autenticacion
  - [ ] Guardar sesion en localStorage
  - [ ] Manejar errores de autenticacion
  - [ ] Tests unitarios para el flow de OAuth

  ## Notas Tecnicas

  - Usar @react-oauth/google
  - Endpoint: POST /api/auth/google
  - Token expira en 24h
```

### Archivo de Sprint Completo

**Archivo:** `.scrum-claude/sprints/001-sprint.yaml`

```yaml
number: 1
name: "Sprint 1 - MVP Auth"
startDate: 2025-12-16
endDate: 2025-12-30
goal: |
  Implementar el sistema de autenticacion basico para el MVP.
  Los usuarios deben poder registrarse y hacer login con Google.
issues:
  - 1   # Login OAuth
  - 2   # Registro de usuarios
  - 3   # Pagina de perfil
notes: |
  - Focus en experiencia de usuario fluida
  - Priorizar seguridad sobre features adicionales
  - Demo programada para el 30 de diciembre
```

---

## Migracion

### De GitHub Projects a Local

Actualmente la migracion automatica no esta soportada. Para migrar manualmente:

1. Ejecuta `/agile:setup` y selecciona backend local
2. Exporta tus issues de GitHub Projects
3. Crea los archivos YAML correspondientes en `.scrum-claude/issues/`

### De .scrum-claude.json a Nueva Configuracion

Si tienes el antiguo archivo `.scrum-claude.json`, el wizard de setup lo detectara:

```
$ /agile:setup

Warning: Configuracion antigua detectada (.scrum-claude.json)

  Se recomienda migrar a la nueva estructura:
  .scrum-claude/
  ├── config.yaml
  └── state.yaml

  Quieres migrar ahora? (s/n):
```

La migracion:
1. Lee tu configuracion existente de `.scrum-claude.json`
2. Crea la estructura de directorios `.scrum-claude/`
3. Convierte la configuracion a formato YAML
4. Crea el archivo de estado inicial

**Nota:** El archivo `.scrum-claude.json` original no se elimina. Puedes borrarlo manualmente despues de verificar la migracion.

---

## Consejos

### Integracion con Git

**Que commitear:**

```gitignore
# SI commitear - configuracion y issues son parte del proyecto
.scrum-claude/config.yaml
.scrum-claude/issues/
.scrum-claude/sprints/

# OPCIONAL - estado del proceso (depende de tu equipo)
.scrum-claude/state.yaml
```

**Que ignorar:**

```gitignore
# NO commitear - cache auto-generado
.scrum-claude/board.yaml
```

Agrega a tu `.gitignore`:

```gitignore
# Scrum Claude cache
.scrum-claude/board.yaml
```

**Consejo:** Si trabajas en equipo, considera commitear `state.yaml` para que todos vean el mismo estado del sprint. Si trabajas solo, puedes ignorarlo.

### Mejores Practicas para Edicion Manual

1. **Siempre actualiza `updatedAt`:** Cuando edites un issue manualmente, actualiza este campo con la fecha actual en formato ISO.

2. **Respeta las transiciones:** Aunque puedes escribir cualquier estado, respetar el workflow evita confusiones.

3. **Usa el formato correcto de numeros:** Los numeros de issue deben ser enteros, no strings.

4. **Mantén consistencia en los nombres:** Usa los mismos nombres de estado que estan en `config.yaml`.

5. **No modifiques `board.yaml`:** Este archivo se regenera automaticamente.

6. **Cuidado con YAML:**
   - Strings con dos puntos necesitan comillas: `title: "Fix: bug de login"`
   - Multiline usa `|` para preservar saltos de linea

### Troubleshooting

#### El issue no aparece en el tablero

**Causa:** El archivo no tiene la extension `.yaml` o tiene un formato incorrecto.

**Solucion:**
1. Verifica que el archivo termina en `.yaml`
2. Valida la sintaxis YAML (puedes usar un validador online)
3. Ejecuta `/agile:sync` para forzar regeneracion

#### Error de transicion invalida

**Causa:** Intentaste mover un issue a un estado no permitido.

**Solucion:**
1. Consulta `config.yaml` para ver las transiciones validas
2. Mueve el issue a un estado intermedio primero

#### Los cambios manuales no se detectan

**Causa:** El cache no se ha actualizado.

**Solucion:**
1. Elimina `.scrum-claude/board.yaml`
2. Ejecuta cualquier comando de scrum-claude para regenerar

#### El sprint no cambia

**Causa:** `state.yaml` no se actualizo.

**Solucion:**
1. Verifica que `currentSprint` en `state.yaml` tiene el numero correcto
2. Actualiza `sprintPhase` si es necesario

#### Conflictos al hacer merge

**Causa:** Multiples personas editaron los mismos archivos.

**Solucion:**
1. Para `state.yaml`: Toma la version con el `lastEventId` mas alto
2. Para issues: Merge manual, manteniendo el `updatedAt` mas reciente
3. Para `board.yaml`: Simplemente eliminalo, se regenerara

---

## Comandos Utiles

| Comando | Descripcion |
|---------|-------------|
| `/agile:setup` | Configurar o reconfigurar el proyecto |
| `/agile:status` | Ver estado actual del sprint |
| `/agile:brainstorm` | Crear nuevas tareas |
| `/agile:refinement` | Refinar items del backlog |
| `/agile:sprint-planning` | Planificar un nuevo sprint |
| `/agile:daily-standup` | Generar reporte de standup |
| `/agile:sync` | Sincronizar y detectar cambios |

---

## Referencias

- [Configuracion Completa](/docs/CONFIG.md) - Referencia de todas las opciones de configuracion
- [Diseno del Backend Local](/docs/plans/2025-12-22-local-backend-design.md) - Documento de diseno tecnico
