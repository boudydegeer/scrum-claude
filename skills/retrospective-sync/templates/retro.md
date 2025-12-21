# Retrospectiva Sprint {{sprint_number}}

**Fecha:** {{date}}
**Participantes:** {{participants}}

## Métricas del Sprint

| Métrica | Valor |
|---------|-------|
| Velocity | {{velocity}} pts |
| Stories Completadas | {{stories_completed}}/{{stories_total}} |
| Bugs Encontrados | {{bugs_found}} |
| Sentiment General | {{sentiment_emoji}} |

## What Went Well

{{#each went_well}}
- {{this}}
{{/each}}

## What Didn't Go Well

{{#each didnt_go_well}}
- {{this}}
{{/each}}

## Root Cause Analysis

{{#each root_causes}}
### {{this.problem}}

{{#each this.whys}}
- **Por qué:** {{this}}
{{/each}}
- **Acción:** {{this.action}}

{{/each}}

## Action Items

| # | Descripción | Issue | Estado |
|---|-------------|-------|--------|
{{#each action_items}}
| {{@index}} | {{this.description}} | [#{{this.issue_number}}]({{this.issue_url}}) | {{this.status_emoji}} {{this.status}} |
{{/each}}

## Notas por Agente

{{#each agent_notes}}
### {{this.agent}}

> {{this.notes}}

{{/each}}

---

*Generado automáticamente por scrum-claude*
