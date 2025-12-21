# Refinement Flow

## Overview
Refinement is the process of preparing backlog items for sprint planning. Tasks MUST be refined before they can enter a sprint.

## Trigger
- User runs `/refinement`
- Sprint Planning detects no refined tasks
- User says "let's refine the backlog"

## Agents Involved
- **Claude** (facilitator) - Leads the refinement session
- **Product Owner** - Clarifies requirements
- **Tech Lead** - Assesses technical feasibility
- **Security** - Identifies security concerns (when relevant)
- **DevOps** - Identifies infrastructure needs (when relevant)

## Skills Used
- `comment-issue` - To update issues with refinement notes

## Prerequisites
- GitHub Project configured (`.scrum-claude.json` exists)
- Backlog items exist in the project

## Process

### Step 1: Start Session
Claude announces: "Let's refine the backlog tasks."

### Step 2: Load Unrefined Tasks
```bash
# Get items without "Refined" label or status
gh project item-list <number> --owner <owner> --format json
```
Filter for items NOT marked as refined.

### Step 3: For Each Unrefined Task

#### 3.1 Read Task
- Read issue title and description
- Identify what type of work it is (feature, bug, tech debt)

#### 3.2 Analyze Feasibility
- If technical questions → Consult **Tech Lead**
- If security concerns → Consult **Security** agent
- If infrastructure needs → Consult **DevOps** agent

#### 3.3 Invocar Spec Writer Agent

Una vez recopilado el input de los agentes expertos, invocar al **Spec Writer Agent** para generar la especificación ejecutable.

**Verificar configuración en `.scrum-claude.json`:**
- Si `specWriter.enabled` es `false` → saltar este paso
- Si no hay configuración → usar defaults (`enabled: true`, `requireApproval: true`, `analyzeCodebase: true`)

**Proceso:**

1. **Preparar inputs para el Spec Writer:**
   - Issue título y descripción original
   - Notas del Tech Lead (arquitectura, enfoque técnico)
   - Notas de Security (si aplica)
   - Notas de DevOps (si aplica)
   - Notas de QA (estrategia de testing)

2. **Invocar Spec Writer:**
   ```
   Agente: spec-writer
   Input: issue + notas de agentes + config
   ```

3. **Si `analyzeCodebase: true`:**
   - El Spec Writer explorará archivos relevantes del proyecto
   - Identificará patrones existentes, paths exactos, código de referencia

4. **Spec Writer genera especificación completa:**
   - Objetivo y contexto
   - Criterios de aceptación
   - Archivos a modificar con paths exactos
   - Pasos de implementación con código
   - Tests requeridos con inputs/outputs
   - Estimación con justificación

5. **Si `requireApproval: true`:**
   - Mostrar spec al usuario
   - Preguntar: "¿Esta spec está correcta? (sí/ajustes necesarios)"
   - Si necesita ajustes → indicar qué cambiar → regenerar
   - Repetir hasta aprobación

6. **Guardar spec según configuración:**
   - Si `output.updateIssue: true` → actualizar body del issue con la spec
   - Si `output.saveMd: true` → guardar en `{output.mdPath}/issue-{N}-spec.md`
   - Si ambos → hacer las dos cosas

**Comando para actualizar issue:**
```bash
gh issue edit <issue-number> --body "$(cat spec.md)"
```

**Resultado:** Issue actualizado con spec completa, listo para continuar el refinement.

#### 3.4 Discuss with User
Ask the user:
1. "What are the acceptance criteria for this task?"
2. "Are there any dependencies?"
3. "What's the estimated complexity? (S/M/L/XL)"

#### 3.5 Update Issue
Use `comment-issue` skill to add:
- Acceptance criteria
- Dependencies identified
- Complexity estimate
- Technical notes from expert agents

#### 3.6 Mark as Refined
Update the issue status/label to "Refined" in GitHub Project.

### Step 4: Continue or Stop
Ask user: "Continue with next task or stop here?"
- If continue → Go to Step 3 with next task
- If stop → End session with summary

## Expected Outcome
- Tasks have clear acceptance criteria
- Estimates are assigned
- Dependencies are documented
- Tasks are marked as "Refined" and ready for sprint planning

## Example Session

```
Claude: "Let's refine the backlog. I found 5 unrefined tasks."

Claude: "Task #42: 'Add user authentication'"
Claude: "Let me consult the Tech Lead about feasibility..."

Tech Lead: "This requires OAuth2 integration. Estimated M complexity.
            Dependencies: Need to set up auth provider first."

Claude: "User, what are the acceptance criteria?"
User: "User can login with Google, session persists for 24h"

Claude: "Updating issue with:
         - Acceptance: Login with Google, 24h session
         - Estimate: M
         - Dependencies: Auth provider setup
         Marking as Refined."

Claude: "Continue with next task?"
```
