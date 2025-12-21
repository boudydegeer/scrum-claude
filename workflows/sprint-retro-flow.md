# Sprint Retrospective Flow

## Overview
Sprint Retrospective is a ceremony for the team to reflect on the past sprint, identify what went well, what could be improved, and define actionable improvements for the next sprint. It's about continuous team improvement.

## Trigger
- User runs `/sprint-retro`
- User says "let's do the retrospective"
- After Sprint Review is completed

## Agents Involved
- **Claude** (facilitator) - Leads the retrospective session
- **Scrum Master** - Provides process observations and tracks action items
- **Tech Lead** - Reflects on technical practices
- **QA Tester** - Reflects on quality practices
- **DevOps** - Reflects on deployment and infrastructure practices
- **Security** - Reflects on security practices (if relevant)

## Skills Used
- `comment-issue` - To document retro outcomes
- `create-issue` - To create action items as trackable tasks

## Prerequisites
- Sprint has ended
- Sprint Review completed (ideally)
- GitHub Project configured

## Process

### Step 1: Start Retrospective
Claude announces: "Starting Sprint Retrospective for Sprint [N]."

Sets the tone: "This is a safe space for honest feedback. Let's focus on improvement, not blame."

### Step 2: Gather Sprint Context
Claude retrieves:
```bash
gh project item-list <number> --owner <owner> --format json
```
Summarize:
- What was planned vs delivered
- Any blockers encountered
- Notable events during sprint

### Step 3: What Went Well (Keep Doing)

#### 3.1 Agent Reflections
Each agent shares positives:

**Tech Lead:**
- Code quality achievements
- Technical wins
- Good collaboration moments

**QA Tester:**
- Quality improvements
- Testing successes
- Fewer bugs than before

**DevOps:**
- Smooth deployments
- Infrastructure wins

**SM:**
- Process improvements noticed
- Team dynamics

#### 3.2 User Input
Claude asks: "What do you think went well this sprint?"

### Step 4: What Didn't Go Well (Stop/Change)

#### 4.1 Agent Reflections
Each agent shares challenges:

**Tech Lead:**
- Technical debt issues
- Blockers faced
- Estimation misses

**QA Tester:**
- Quality gaps
- Testing challenges
- Late-found bugs

**DevOps:**
- Deployment issues
- Infrastructure problems

**SM:**
- Process friction
- Communication gaps

#### 4.2 User Input
Claude asks: "What challenges did you face? What should we improve?"

### Step 5: Identify Root Causes
For each problem identified:
- Ask "Why did this happen?"
- Dig deeper with follow-up "Why?" (5 Whys technique)
- Identify systemic issues vs one-time problems

### Step 6: Define Action Items

#### 6.1 Prioritize Issues
Rank problems by:
1. Impact on team productivity
2. Frequency of occurrence
3. Ease of fixing

#### 6.2 Create Specific Actions
For top 2-3 issues, define:
- What specific action will address it?
- Who is responsible?
- When should it be done?

#### 6.3 Create Tracking Issues
For each action item:
```bash
gh issue create --title "[Retro] Action Item: [description]" \
  --body "From Sprint [N] Retro: [details]" \
  --label "retro-action"
```

### Step 7: Review Previous Action Items
If previous retro had action items:
- Were they completed?
- Did they help?
- Any adjustments needed?

### Step 8: Cierre y Documentación

#### 8.1 Compilar datos de la retrospectiva

Antes de cerrar, recopilar toda la información generada durante la sesión:

**Datos a compilar:**
- Sprint number y fecha actual
- Métricas del sprint (velocity, stories completadas, bugs)
- Sentiment general del equipo
- Items de "What went well" (de Steps 3-4)
- Items de "What didn't go well" (de Steps 3-4)
- Análisis de causas raíz (de Step 5)
- Action items creados con sus issue IDs (de Step 6)
- Notas y observaciones de cada agente participante

#### 8.2 Sincronizar y documentar

Invocar el skill `retrospective-sync` con los datos compilados.

El skill se encargará de:
1. Verificar configuración (o guiar setup si no existe)
2. Generar archivo MD permanente de la retrospectiva
3. Sincronizar con GitHub Project board (si configurado)
4. Actualizar estado de action items de retrospectivas anteriores
5. Reportar resumen de lo guardado/sincronizado

**Ejemplo de invocación:**
```
Usar skill retrospective-sync con:
- sprint: 5
- date: 2025-01-15
- metrics: { velocity: 34, storiesCompleted: 8, storiesTotal: 10, bugs: 3 }
- sentiment: positive
- wentWell: [lista de items]
- didntGoWell: [lista de items]
- rootCauses: [análisis estructurado]
- actionItems: [{ description, issueNumber, issueUrl, status }]
- agentNotes: [{ agent, notes }]
```

#### 8.3 Cerrar sesión

Claude summarizes:
- Key wins to celebrate
- Problems acknowledged
- Action items committed
- Ownership assigned
- Confirmation of documentation saved

## Expected Outcome
- Team has reflected honestly on the sprint
- Positive practices are acknowledged and encouraged
- Problems are identified with root causes
- 2-3 concrete action items with owners are created
- Previous action items are reviewed
- Team morale is considered

## Example Session

```
Claude: "Starting Sprint Retrospective for Sprint 3."
Claude: "This is a safe space. Let's focus on improvement."

Claude: "Sprint 3 context: Delivered 7 of 9 tasks,
         velocity 18 points, 2 carryovers."

Claude: "What went well?"

Tech Lead: "Code reviews were faster this sprint. We caught
            issues earlier and PRs didn't sit for days."

QA: "Test coverage improved to 85%. Found fewer bugs in
     review because of better unit tests."

DevOps: "Zero deployment failures. The new staging
         environment really helped catch issues."

SM: "Standups were more focused. We stuck to 15 minutes."

User: "Communication was better. I felt informed about progress."

Claude: "Great wins! Now, what didn't go well?"

Tech Lead: "Task #45 was badly underestimated. We said M but
            it was really XL. Caused carryover."

QA: "I was pulled into testing too late on some tasks.
     Not enough time for thorough testing."

DevOps: "Documentation for deployment steps was outdated.
         Wasted time figuring out changes."

SM: "We had 2 unplanned tasks added mid-sprint that
     disrupted focus."

User: "Sometimes I wasn't sure what was blocked vs in progress."

Claude: "Let's dig deeper. Why was #45 underestimated?"

Tech Lead: "We didn't break it down enough in refinement.
            Hidden complexity in the database migration."

Claude: "Root cause: Insufficient task breakdown in refinement."

Claude: "Top 3 issues to address:
         1. Estimation accuracy (2 mentions)
         2. QA involved too late (1 mention)
         3. Outdated documentation (1 mention)"

Claude: "Let's create action items."

SM: "Action 1: During refinement, any task involving DB changes
     must be broken into subtasks. Owner: Tech Lead."

SM: "Action 2: QA must be tagged on PRs within 1 day of
     In Progress. Owner: Scrum Master to enforce."

DevOps: "Action 3: I'll update deployment docs this week
         and add to PR checklist. Owner: DevOps."

Claude: [Creates 3 GitHub issues with "retro-action" label]

Claude: "Sprint 3 Retro Complete:
         Wins: Faster code reviews, better test coverage,
               zero deployment failures
         Actions: 3 items created and assigned

         Great sprint team! Let's keep improving."
```
