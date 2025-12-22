# Scrum-Claude Architecture

This document provides a comprehensive architectural overview of the Scrum-Claude framework, including system diagrams, state machines, and data flows.

---

## Table of Contents

1. [System Overview](#1-system-overview)
2. [Backend Selection Flow](#2-backend-selection-flow)
3. [Issue State Machine](#3-issue-state-machine)
4. [Sprint Lifecycle](#4-sprint-lifecycle)
5. [Ceremony Workflow](#5-ceremony-workflow)
6. [File Structure (Local Backend)](#6-file-structure-local-backend)
7. [Data Flow](#7-data-flow)

---

## 1. System Overview

High-level architecture showing the relationship between the user (Claude Code), backend interfaces, and storage systems.

```mermaid
flowchart TD
    subgraph User["User Layer"]
        CC[Claude Code]
        Human[Human Supervisor]
    end

    subgraph Interface["Backend Interface Layer"]
        BI[Backend Interface]
        MCP[MCP Server<br/>github-project-watcher]
    end

    subgraph Commands["Commands Layer"]
        Setup["/agile:setup"]
        Planning["/agile:sprint-planning"]
        Standup["/agile:daily-standup"]
        Execute["/agile:execute"]
        Review["/agile:code-review"]
        Retro["/agile:retrospective"]
        Blockers["/agile:blockers"]
        Metrics["/agile:metrics"]
    end

    subgraph Agents["Agents Layer"]
        SM[Scrum Master]
        TL[Tech Lead]
        CR[Code Reviewer]
        QA[QA Tester]
        DO[DevOps]
        SEC[Security]
        SW[Spec Writer]
    end

    subgraph Storage["Storage Layer"]
        subgraph GitHub["GitHub Backend"]
            GHP[GitHub Projects API]
            GHI[GitHub Issues]
        end
        subgraph Local["Local Backend"]
            YAML[YAML Files]
            Issues[issues/*.yaml]
            Sprints[sprints/*.yaml]
        end
    end

    Human --> CC
    CC --> Commands
    Commands --> Agents
    Commands --> BI
    Agents --> BI
    BI --> MCP
    MCP --> GHP
    BI --> YAML
    YAML --> Issues
    YAML --> Sprints
    GHP --> GHI
```

### Human-On-The-Loop Architecture

The system operates with a "Human-On-The-Loop" philosophy where AI agents execute work autonomously while humans supervise and approve critical decisions.

```mermaid
flowchart TB
    subgraph Levels["Levels of Human Involvement"]
        L1["Level 1: Passive<br/>(90% of the time)<br/>Agents work autonomously"]
        L2["Level 2: Notified<br/>(Alerts)<br/>Human decides to act or ignore"]
        L3["Level 3: Required<br/>(Checkpoints)<br/>System STOPS for approval"]
        L4["Level 4: Override<br/>(Intervention)<br/>Human takes manual control"]
    end

    subgraph Checkpoints["Critical Checkpoints"]
        CP1["Design Approval"]
        CP2["Security Changes"]
        CP3["Production Deploy"]
        CP4["Blocker Escalation"]
    end

    L1 --> L2
    L2 --> L3
    L3 --> L4
    L3 --> Checkpoints
```

---

## 2. Backend Selection Flow

The setup wizard flow for configuring either GitHub Projects or local file backend.

```mermaid
flowchart TD
    Start(["/agile:setup"]) --> CheckMigration{Check for<br/>old config?}

    CheckMigration -->|".scrum-claude.json exists"| MigratePrompt["Mostrar: Configuracion<br/>antigua detectada"]
    CheckMigration -->|"No old config"| SelectBackend

    MigratePrompt --> MigrateChoice{Migrar ahora?}
    MigrateChoice -->|"Si"| DoMigration["1. Read .scrum-claude.json<br/>2. Create .scrum-claude/<br/>3. Convert to YAML<br/>4. Create state.yaml"]
    MigrateChoice -->|"No"| UseExisting["Usar config existente"]
    DoMigration --> SelectBackend

    SelectBackend["Paso 1/5: Selecciona Backend"]
    SelectBackend --> BackendChoice{Backend?}

    BackendChoice -->|"GitHub Projects"| VerifyAuth["Paso 2/5: Verificar<br/>gh auth status"]
    BackendChoice -->|"Local"| LocalSetup

    VerifyAuth --> AuthOK{Autenticado?}
    AuthOK -->|"No"| AuthError["Error: Ejecuta<br/>gh auth login"]
    AuthOK -->|"Si"| DetectProject["Paso 3/5: Detectar<br/>proyecto desde git remote"]

    DetectProject --> ProjectFound{Proyectos<br/>encontrados?}
    ProjectFound -->|"0"| NoProjects["Error: Crear proyecto<br/>en GitHub primero"]
    ProjectFound -->|"1"| AutoSelect["Auto-seleccionar<br/>proyecto unico"]
    ProjectFound -->|"2+"| UserSelect["Mostrar lista<br/>para seleccion"]

    AutoSelect --> ConfigFields["Paso 4/5: Configurar<br/>campos automaticamente"]
    UserSelect --> ConfigFields

    ConfigFields --> DetectFields["Auto-detectar:<br/>Status, Sprint, Priority, Estimate"]
    DetectFields --> MapStatuses["Mapear statuses:<br/>backlog, todo, inProgress,<br/>inReview, done"]
    MapStatuses --> ConfirmMapping{Mapeo correcto?}
    ConfirmMapping -->|"No"| ManualMapping["Mapear manualmente<br/>cada status"]
    ConfirmMapping -->|"Si"| SaveConfig
    ManualMapping --> SaveConfig

    SaveConfig["Paso 5/5: Guardar<br/>.scrum-claude/config.yaml<br/>.scrum-claude/state.yaml"]

    subgraph LocalSetup["Local Backend Setup"]
        CreateDirs["Crear estructura:<br/>.scrum-claude/<br/>├── config.yaml<br/>├── state.yaml<br/>├── issues/<br/>└── sprints/"]
        CreateDirs --> LocalConfig["Generar config.yaml<br/>con backend: local"]
        LocalConfig --> LocalState["Crear state.yaml<br/>con nextIssueId: 1"]
    end

    LocalSetup --> AdvancedOptions
    SaveConfig --> AdvancedOptions

    AdvancedOptions{Opciones<br/>avanzadas?}
    AdvancedOptions -->|"Si"| ConfigGroups["5 grupos de opciones:<br/>1. Sprint<br/>2. Calidad<br/>3. Checks<br/>4. Blockers<br/>5. Spec Writer"]
    AdvancedOptions -->|"No"| FinalMessage
    ConfigGroups --> FinalMessage

    FinalMessage["Setup completado<br/>Mostrar comandos disponibles"]
```

---

## 3. Issue State Machine

State diagram showing all valid issue states and their transitions.

```mermaid
stateDiagram-v2
    [*] --> Backlog: Issue Created

    Backlog --> Todo: Refinement Complete

    Todo --> InProgress: Work Started
    Todo --> Backlog: Deprioritized

    InProgress --> InReview: Implementation Done
    InProgress --> Blocked: Blocker Found
    InProgress --> Todo: Work Paused

    Blocked --> InProgress: Blocker Resolved
    Blocked --> Todo: Reassigned

    InReview --> Done: QA Passed
    InReview --> InProgress: QA Failed / Changes Requested

    Done --> [*]

    note right of Backlog
        Unrefined items
        Not ready for sprint
    end note

    note right of Todo
        Refined & estimated
        Ready for work
    end note

    note right of InProgress
        Active development
        TDD cycle running
    end note

    note right of Blocked
        External dependency
        Auto-escalate after 4h
    end note

    note right of InReview
        Code review
        Quality gate check
    end note

    note right of Done
        Merged to main
        Deployed (if applicable)
    end note
```

### State Transition Rules

```mermaid
flowchart LR
    subgraph Transitions["Valid Transitions"]
        B[Backlog] -->|"Refinar"| T[Todo]
        T -->|"Iniciar"| IP[In Progress]
        T -->|"Deprioritizar"| B
        IP -->|"Completar"| IR[In Review]
        IP -->|"Bloquear"| BL[Blocked]
        IP -->|"Pausar"| T
        BL -->|"Resolver"| IP
        BL -->|"Reasignar"| T
        IR -->|"Aprobar"| D[Done]
        IR -->|"Rechazar"| IP
    end
```

---

## 4. Sprint Lifecycle

State diagram showing the phases of a sprint from planning to retrospective.

```mermaid
stateDiagram-v2
    [*] --> Planning: Sprint Start

    Planning --> Execution: Sprint Goal Defined<br/>Tasks Selected

    Execution --> Execution: Daily Standup
    Execution --> Execution: Task Completed
    Execution --> Execution: Blocker Resolved

    Execution --> Review: All Tasks Done<br/>OR Sprint End Date

    Review --> Retrospective: Demo Complete<br/>Feedback Collected

    Retrospective --> Planning: Action Items Created<br/>Next Sprint

    note right of Planning
        /agile:sprint-planning
        Select refined tasks
        Define sprint goal
        Calculate capacity
    end note

    note right of Execution
        /agile:execute
        /agile:daily-standup
        /agile:blockers
        Work on tasks
    end note

    note right of Review
        /agile:sprint-review
        Demo completed work
        Gather stakeholder feedback
    end note

    note right of Retrospective
        /agile:retrospective
        What went well
        What to improve
        Action items
    end note
```

### Sprint Phases Detail

```mermaid
flowchart TB
    subgraph Planning["Planning Phase"]
        P1["Check refined tasks exist"]
        P2["Display backlog"]
        P3["Calculate capacity<br/>(velocity history)"]
        P4["Select sprint items"]
        P5["Define sprint goal"]
        P6["Assign to sprint"]
        P1 --> P2 --> P3 --> P4 --> P5 --> P6
    end

    subgraph Execution["Execution Phase"]
        E1["Get next task by priority"]
        E2["Assign to Developer"]
        E3["Execute with TDD"]
        E4["Run Quality Gate"]
        E5{"Gate Pass?"}
        E6["Create PR & Merge"]
        E7["Retry or Escalate"]
        E1 --> E2 --> E3 --> E4 --> E5
        E5 -->|"Yes"| E6
        E5 -->|"No"| E7
        E6 --> E1
        E7 --> E3
    end

    subgraph Review["Review Phase"]
        R1["Gather completed items"]
        R2["Demo to stakeholders"]
        R3["Collect feedback"]
        R4["Update backlog"]
    end

    subgraph Retro["Retrospective Phase"]
        RT1["What went well"]
        RT2["What didn't go well"]
        RT3["Root cause analysis"]
        RT4["Create action items"]
        RT5["Sync to GitHub/docs"]
    end

    Planning --> Execution --> Review --> Retro
    Retro -->|"Next Sprint"| Planning
```

---

## 5. Ceremony Workflow

Flowchart showing when and how each Agile ceremony is triggered.

```mermaid
flowchart TB
    subgraph Triggers["Ceremony Triggers"]
        Daily["Daily<br/>(cada dia)"]
        Weekly["Weekly<br/>(cada semana)"]
        SprintStart["Sprint Start<br/>(cada 2 semanas)"]
        SprintEnd["Sprint End<br/>(cada 2 semanas)"]
    end

    subgraph Ceremonies["Ceremonies"]
        Standup["/agile:daily-standup<br/>Generate status report"]
        Refinement["/agile:refinement<br/>Prepare backlog items"]
        Planning["/agile:sprint-planning<br/>Select sprint tasks"]
        Review["/agile:sprint-review<br/>Demo completed work"]
        Retro["/agile:retrospective<br/>Team improvement"]
    end

    Daily --> Standup
    Weekly --> Refinement
    SprintStart --> Planning
    SprintEnd --> Review
    Review --> Retro

    Refinement -->|"Tasks refined"| Planning
    Planning -->|"Sprint started"| Standup
```

### Ceremony Timeline

```mermaid
gantt
    title Sprint Ceremony Timeline (2 Week Sprint)
    dateFormat  YYYY-MM-DD

    section Week 1
    Sprint Planning      :milestone, m1, 2025-01-01, 0d
    Daily Standup 1      :milestone, d1, 2025-01-01, 0d
    Daily Standup 2      :milestone, d2, 2025-01-02, 0d
    Daily Standup 3      :milestone, d3, 2025-01-03, 0d
    Refinement Session   :milestone, r1, 2025-01-03, 0d
    Daily Standup 4      :milestone, d4, 2025-01-06, 0d
    Daily Standup 5      :milestone, d5, 2025-01-07, 0d

    section Week 2
    Daily Standup 6      :milestone, d6, 2025-01-08, 0d
    Daily Standup 7      :milestone, d7, 2025-01-09, 0d
    Refinement Session   :milestone, r2, 2025-01-10, 0d
    Daily Standup 8      :milestone, d8, 2025-01-10, 0d
    Daily Standup 9      :milestone, d9, 2025-01-13, 0d
    Daily Standup 10     :milestone, d10, 2025-01-14, 0d
    Sprint Review        :milestone, m2, 2025-01-14, 0d
    Retrospective        :milestone, m3, 2025-01-14, 0d
```

### Ceremony Details

```mermaid
flowchart LR
    subgraph DailyStandup["Daily Standup"]
        DS1["Gather Data<br/>- Project items<br/>- Git commits<br/>- Branch status"]
        DS2["Categorize by Status<br/>- Done (24h)<br/>- In Progress<br/>- Blocked"]
        DS3["Generate Report<br/>- Yesterday<br/>- Today<br/>- Blockers"]
        DS1 --> DS2 --> DS3
    end

    subgraph Refinement["Refinement"]
        RF1["Load Unrefined Tasks"]
        RF2["For Each Task:<br/>- Tech Lead analysis<br/>- Security review<br/>- DevOps review"]
        RF3["Invoke Spec Writer<br/>Generate executable spec"]
        RF4["User Approval<br/>- Acceptance criteria<br/>- Estimate"]
        RF5["Mark as Refined"]
        RF1 --> RF2 --> RF3 --> RF4 --> RF5
    end

    subgraph SprintPlanning["Sprint Planning"]
        SP1["Check Refined Tasks"]
        SP2["Calculate Capacity<br/>(velocity history)"]
        SP3["Select Items<br/>by priority"]
        SP4["Define Sprint Goal"]
        SP5["Assign to Sprint"]
        SP1 --> SP2 --> SP3 --> SP4 --> SP5
    end
```

---

## 6. File Structure (Local Backend)

Diagram showing the `.scrum-claude/` directory structure for local file storage.

```mermaid
flowchart TB
    subgraph Root["Project Root"]
        Config[".scrum-claude/"]
    end

    subgraph ConfigDir[".scrum-claude/"]
        ConfigYAML["config.yaml<br/><small>Configuration settings</small>"]
        StateYAML["state.yaml<br/><small>Runtime state</small>"]
        IssuesDir["issues/"]
        SprintsDir["sprints/"]
        BoardYAML["board.yaml<br/><small>Optional: board cache</small>"]
    end

    subgraph Issues["issues/"]
        Issue1["1.yaml<br/><small>Issue #1</small>"]
        Issue2["2.yaml<br/><small>Issue #2</small>"]
        IssueN["..."]
    end

    subgraph Sprints["sprints/"]
        Sprint1["sprint-1.yaml"]
        Sprint2["sprint-2.yaml"]
        SprintN["..."]
    end

    Config --> ConfigDir
    ConfigDir --> IssuesDir
    ConfigDir --> SprintsDir
    IssuesDir --> Issues
    SprintsDir --> Sprints
```

### Configuration Files Structure

```mermaid
flowchart LR
    subgraph ConfigYAML["config.yaml"]
        C1["version: '2.0'"]
        C2["backend: local | github"]
        C3["workflow:<br/>  statuses:<br/>    - name: Backlog<br/>      transitions: [Todo]<br/>    - name: Todo<br/>      transitions: [InProgress]<br/>    ..."]
        C4["sprint:<br/>  durationDays: 14<br/>  currentNumber: 1"]
        C5["qualityGates:<br/>  minCoverage: 80<br/>  requiredChecks: [tests, lint]"]
        C6["estimation:<br/>  scale: fibonacci<br/>  values: {1: '< 1h', ...}"]
    end

    subgraph StateYAML["state.yaml"]
        S1["currentSprint: 1"]
        S2["sprintPhase: planning | execution | review"]
        S3["ceremonies:<br/>  refinement: pending | done<br/>  planning: pending | done<br/>  ..."]
        S4["events: []"]
        S5["velocity: [8, 12, 11]"]
        S6["nextIssueId: 1<br/><small>(local only)</small>"]
    end
```

### Issue File Structure

```mermaid
flowchart TB
    subgraph IssueFile["issues/42.yaml"]
        I1["id: 42"]
        I2["title: 'Add user authentication'"]
        I3["description: 'OAuth2 integration'"]
        I4["status: In Progress"]
        I5["priority: High"]
        I6["estimate: 8"]
        I7["sprint: 5"]
        I8["assignee: Developer"]
        I9["labels: [feature, auth]"]
        I10["createdAt: 2025-01-15T10:00:00Z"]
        I11["updatedAt: 2025-01-16T14:30:00Z"]
        I12["blockers: []"]
        I13["comments:<br/>  - author: Tech Lead<br/>    date: 2025-01-15<br/>    text: 'Use OAuth2...'"]
    end
```

---

## 7. Data Flow

Sequence diagram showing how an issue moves through the system with event generation and state updates.

```mermaid
sequenceDiagram
    participant H as Human
    participant CC as Claude Code
    participant SM as Scrum Master
    participant Dev as Developer Agent
    participant QA as QA Agent
    participant BI as Backend Interface
    participant GH as GitHub/Local Storage

    Note over H,GH: Issue Creation & Refinement
    H->>CC: /agile:brainstorm "Add auth"
    CC->>SM: Create issue
    SM->>BI: create_issue(title, description)
    BI->>GH: POST /issues or write YAML
    GH-->>BI: issue_id: 42
    BI-->>SM: Issue #42 created
    SM-->>CC: "Created issue #42"

    Note over H,GH: Refinement
    H->>CC: /agile:refinement
    CC->>SM: Load unrefined tasks
    SM->>BI: get_issues(status: backlog)
    BI->>GH: Query issues
    GH-->>BI: [Issue #42, ...]
    SM->>CC: Analyze with Tech Lead, Security
    CC->>H: "Acceptance criteria?"
    H->>CC: "OAuth2, 24h session"
    SM->>BI: update_issue(42, {refined: true})
    BI->>GH: Update issue

    Note over H,GH: Sprint Planning
    H->>CC: /agile:sprint-planning 5
    CC->>SM: Get refined tasks
    SM->>BI: get_issues(refined: true)
    BI->>GH: Query
    GH-->>BI: [Issue #42, ...]
    SM-->>CC: Show capacity & options
    CC->>H: "Include #42?"
    H->>CC: "Yes"
    SM->>BI: move_issue(42, "Todo", sprint: 5)
    BI->>GH: Update status & sprint

    Note over H,GH: Execution
    H->>CC: /agile:execute
    CC->>SM: Get next task
    SM->>BI: get_issues(status: todo, sprint: 5)
    BI->>GH: Query
    GH-->>BI: Issue #42
    SM->>Dev: Assign task #42
    SM->>BI: move_issue(42, "In Progress")
    BI->>GH: Update status

    Dev->>Dev: Implement with TDD
    Dev->>QA: Code complete
    SM->>BI: move_issue(42, "In Review")
    BI->>GH: Update status

    QA->>QA: Run quality gate
    QA-->>SM: Gate passed
    SM->>BI: move_issue(42, "Done")
    BI->>GH: Update status
    SM->>BI: update_velocity(sprint: 5, points: +8)
    BI->>GH: Update metrics
```

### Event Flow Detail

```mermaid
sequenceDiagram
    participant Action as Action Trigger
    participant BI as Backend Interface
    participant ES as Event Store
    participant State as State Manager
    participant Storage as Storage Layer

    Note over Action,Storage: Event Generation
    Action->>BI: move_issue(42, "In Progress")
    BI->>ES: emit(ISSUE_STATUS_CHANGED, {id: 42, from: Todo, to: InProgress})
    ES->>State: update_state()
    State->>State: Validate transition
    State->>Storage: persist_change()
    Storage-->>State: success
    State-->>ES: state_updated
    ES->>ES: store_event(timestamp, type, payload)
    ES-->>BI: event_id: 1234
    BI-->>Action: success
```

### Quality Gate Flow

```mermaid
sequenceDiagram
    participant Dev as Developer
    participant QG as Quality Gate
    participant Tests as Test Runner
    participant Lint as Linter
    participant Sec as Security Scanner
    participant BI as Backend

    Dev->>QG: Run quality gate

    par Run all checks
        QG->>Tests: npm test
        Tests-->>QG: PASS/FAIL
    and
        QG->>Lint: npm run lint
        Lint-->>QG: PASS/FAIL
    and
        QG->>Sec: npm audit
        Sec-->>QG: PASS/FAIL
    end

    alt All checks pass
        QG->>BI: Approve merge
        BI-->>Dev: PR ready to merge
    else Any check fails
        QG->>QG: Attempt auto-fix
        alt Auto-fix succeeds
            QG->>BI: Approve merge
        else Auto-fix fails
            QG->>Dev: Request manual fix or override
        end
    end
```

---

## Component Interactions Summary

```mermaid
flowchart TB
    subgraph UserInterface["User Interface"]
        Commands["Slash Commands<br/>/agile:*"]
        Human["Human Supervisor"]
    end

    subgraph AgentLayer["Agent Layer"]
        SM["Scrum Master<br/>(Orchestrator)"]
        Experts["Expert Agents<br/>Tech Lead, QA, Security,<br/>DevOps, Code Reviewer"]
        SW["Spec Writer<br/>(Documentation)"]
    end

    subgraph WorkflowEngine["Workflow Engine"]
        Flows["Workflow Flows<br/>execute-sprint, refinement,<br/>planning, quality-gate"]
        Skills["Skills<br/>move-issue, estimate,<br/>quality-gate, execute-task"]
    end

    subgraph BackendLayer["Backend Layer"]
        GHBackend["GitHub Backend<br/>Projects API + Issues"]
        LocalBackend["Local Backend<br/>YAML Files"]
    end

    subgraph StateManagement["State Management"]
        Config["config.yaml"]
        State["state.yaml"]
        Events["Event Store"]
        Metrics["Velocity & Metrics"]
    end

    Commands --> SM
    Human --> Commands
    SM --> Experts
    SM --> SW
    SM --> Flows
    Flows --> Skills
    Skills --> GHBackend
    Skills --> LocalBackend
    GHBackend --> StateManagement
    LocalBackend --> StateManagement
```

---

## Appendix: Status Mapping

| Internal Status | Default GitHub Status | Transitions To |
|----------------|----------------------|----------------|
| `backlog` | Backlog | Todo |
| `todo` | Todo, Ready | In Progress, Backlog |
| `inProgress` | In Progress, Doing | In Review, Blocked, Todo |
| `inReview` | In Review, Testing | Done, In Progress |
| `blocked` | Blocked | In Progress, Todo |
| `done` | Done, Complete | - |

---

## Appendix: Configuration Reference

### Key Configuration Sections

| Section | Purpose |
|---------|---------|
| `backend` | Storage type (github/local) |
| `github` | GitHub Projects connection settings |
| `local` | Local file paths |
| `workflow.statuses` | Status definitions and transitions |
| `sprint` | Sprint duration and current number |
| `estimation` | Story point scale and values |
| `qualityGates` | Code quality requirements |
| `blockers` | Auto-escalation settings |
| `approvals` | Checkpoint timeout settings |
| `mcp` | MCP server polling configuration |

---

*This architecture documentation is auto-generated and maintained as part of the scrum-claude project.*
