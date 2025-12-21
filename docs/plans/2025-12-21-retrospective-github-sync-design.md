# Diseño: Integración de Retrospectivas con GitHub Board

## Resumen
Integrar el sistema de retrospectivas con un GitHub Project board separado y generar archivos MD como documentación permanente. La funcionalidad es opcional y configurable.

## Decisiones de Diseño
- Board separado dedicado a retrospectivas (no el board del sprint)
- Campos completos con seguimiento: sprint, fecha, sentiment, métricas, action items (total/completados)
- Archivos MD detallados con secciones: métricas, what went well/didn't, root cause analysis, action items, notas por agente
- Ruta de archivos configurable en settings
- Comportamiento cuando no hay config: preguntar al usuario si quiere configurar

## Arquitectura
Enfoque elegido: Skill dedicada `retrospective-sync` + workflow extendido

### Configuración en Settings
Se extiende `.scrum-claude.json` con sección `retrospective`:

```json
{
  "retrospective": {
    "boardId": "PVT_xxxx",
    "docsPath": "docs/retrospectives",
    "fields": {
      "sprint": "Sprint",
      "date": "Date",
      "sentiment": "Sentiment",
      "velocity": "Velocity",
      "storiesCompleted": "Stories Completed",
      "actionItemsTotal": "Action Items",
      "actionItemsCompleted": "Actions Done",
      "mdLink": "Doc Link"
    }
  }
}
```

Comportamiento:
- Si `retrospective` no existe → preguntar al usuario si quiere configurar
- Si `boardId` es null/vacío → solo genera MD local
- `docsPath` default: `docs/retrospectives`
- `fields` permite mapear nombres personalizados del board

### Estructura del Archivo MD
Ubicación: `{docsPath}/sprint-{N}-retro.md`

```markdown
# Retrospectiva Sprint {N}

**Fecha:** YYYY-MM-DD
**Participantes:** Tech Lead, QA, DevOps, Scrum Master

## Métricas del Sprint
| Métrica | Valor |
|---------|-------|
| Velocity | X pts |
| Stories Completadas | X/Y |
| Bugs Encontrados | X |
| Sentiment General | 😀/😐/😞 |

## What Went Well
- Item 1
- Item 2

## What Didn't Go Well
- Item 1
- Item 2

## Root Cause Analysis
### Problema identificado
- **Por qué:** Razón nivel 1
- **Por qué:** Razón nivel 2
- **Acción:** Acción correctiva

## Action Items
| # | Descripción | Issue | Estado |
|---|-------------|-------|--------|
| 1 | Descripción | [#XX](link) | 🔴 Pendiente |

## Notas por Agente
### Tech Lead
> Notas...

### QA
> Notas...
```

### Skill `retrospective-sync`
Nueva skill en `skills/retrospective-sync/SKILL.md`

**Responsabilidades:**
1. Leer configuración de `retrospective` en settings
2. Si no hay config → preguntar al usuario
3. Generar archivo MD con información recolectada
4. Crear/actualizar item en GitHub Project (si boardId configurado)
5. Actualizar conteo de action items en futuras ejecuciones

**Inputs (del workflow):**
- Sprint number, fecha
- Métricas (velocity, stories, bugs)
- Sentiment
- Secciones de análisis
- Lista de action items con issue IDs
- Notas por agente

**Flujo:**
1. Cargar config desde .scrum-claude.json
2. Si !config.retrospective → prompt configuración
3. Generar contenido MD desde template
4. Escribir archivo
5. Si boardId → crear/actualizar item en GitHub
6. Retornar resumen

### Integración con Workflow
Modificar `workflows/sprint-retro-flow.md` Step 8:

**8.1 Compilar datos:** Recopilar métricas, análisis, action items, notas de agentes

**8.2 Sincronizar:** Invocar skill `retrospective-sync`

**Setup interactivo:**
```
> No encontré configuración de retrospectiva.
> ¿Deseas configurarla ahora?
>
> 1. Sí, configurar board y ruta de docs
> 2. Solo configurar ruta de docs (sin board)
> 3. Continuar sin guardar (solo esta vez)
```

## Archivos a Crear
```
skills/retrospective-sync/
├── SKILL.md
└── templates/
    └── retro.md
```

## Archivos a Modificar
- `schemas/scrum-claude.schema.json` - Agregar sección "retrospective"
- `workflows/sprint-retro-flow.md` - Agregar Step 8.2
- `commands/retrospective.md` - Documentar nueva funcionalidad

## Dependencias
- GitHub CLI (`gh`) para operaciones con project board
- Script `scripts/gh-project-helper.sh` (extender si necesario)

## Comandos gh Requeridos
```bash
gh project item-create {boardId} --title "Sprint {N} Retro"
gh project item-edit --id {itemId} --field-id {fieldId} --text "value"
```
