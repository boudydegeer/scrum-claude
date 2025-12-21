## Objetivo

{{objective}}

## Contexto

{{context}}

## Criterios de Aceptación

{{#each acceptance_criteria}}
- [ ] {{this}}
{{/each}}

## Implementación

### Archivos a modificar/crear

| Archivo | Acción | Descripción |
|---------|--------|-------------|
{{#each files}}
| `{{this.path}}` | {{this.action}} | {{this.description}} |
{{/each}}

### Pasos detallados

{{#each steps}}
#### Paso {{add @index 1}}: {{this.title}}

{{this.description}}

{{#if this.code}}
```{{this.language}}
{{this.code}}
```
{{/if}}

{{/each}}

### Tests requeridos

{{#each tests}}
- [ ] `{{this.name}}`: {{this.description}}
  - **Input**: {{this.input}}
  - **Expected**: {{this.expected}}
{{/each}}

## Dependencias

{{#if dependencies}}
{{#each dependencies}}
- [#{{this.number}}]({{this.url}}) - {{this.title}}
{{/each}}
{{else}}
Ninguna
{{/if}}

## Notas técnicas

{{technical_notes}}

## Estimación

**{{estimate}}** - {{estimate_justification}}

---

*Spec generada por Spec Writer Agent durante refinement*
