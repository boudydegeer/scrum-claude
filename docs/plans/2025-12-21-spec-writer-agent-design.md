# Diseño: Spec Writer Agent

## Problema

Issues creados directamente en GitHub (sin pasar por brainstorm/write-plan) llegan a refinement sin especificaciones. Esto causa:
- Ambigüedad en la implementación
- Dependencia de modelos capaces de inferir contexto
- Inconsistencia en la calidad de las tareas

## Solución

Crear un agente **Spec Writer** que durante el refinement genere specs tan detalladas que hasta un modelo Haiku pueda implementarlas.

## Decisiones de Diseño

- **Agente dedicado** en `agents/spec-writer.md`
- **Se activa después** de consultar a los agentes expertos (Tech Lead, Security, DevOps, QA)
- **Output configurable**: issue, archivo MD, o ambos
- **Aprobación configurable**: puede requerir OK del usuario o ser automático
- **Análisis de codebase configurable**: puede leer archivos para contexto o no

## Configuración

En `.scrum-claude.json`:

```json
{
  "specWriter": {
    "enabled": true,
    "requireApproval": true,
    "analyzeCodebase": true,
    "output": {
      "updateIssue": true,
      "saveMd": false,
      "mdPath": "docs/specs"
    },
    "templatePath": "templates/spec-template.md"
  }
}
```

### Campos

| Campo | Tipo | Default | Descripción |
|-------|------|---------|-------------|
| `enabled` | boolean | `true` | Activa/desactiva el Spec Writer |
| `requireApproval` | boolean | `true` | Requiere aprobación del usuario antes de guardar |
| `analyzeCodebase` | boolean | `true` | Lee archivos del proyecto para contexto |
| `output.updateIssue` | boolean | `true` | Actualiza el body del issue |
| `output.saveMd` | boolean | `false` | Guarda archivo MD |
| `output.mdPath` | string | `docs/specs` | Ruta para archivos MD |
| `templatePath` | string | - | Template personalizado (opcional) |

## Agente Spec Writer

### Identidad
- **Nombre**: Spec Writer
- **Rol**: Especialista en escribir especificaciones técnicas ejecutables
- **Objetivo**: Generar specs tan detalladas que cualquier modelo pueda implementarlas

### Inputs
- Título y descripción original del issue
- Input consolidado de agentes (Tech Lead, Security, DevOps, QA)
- Contexto del codebase (si `analyzeCodebase: true`)

### Proceso
1. Analiza el issue y los inputs de agentes
2. Si `analyzeCodebase: true` → explora archivos relevantes
3. Identifica archivos a modificar/crear
4. Define pasos de implementación con código exacto
5. Define tests requeridos
6. Genera spec completa usando el template

### Características
- No asume nada - todo queda explícito
- Incluye código real, no pseudo-código
- Paths absolutos desde raíz del proyecto
- Tests con nombres de funciones y assertions esperadas

## Template de Spec

```markdown
## Objetivo
[Qué se logra al completar esta tarea - 1-2 oraciones]

## Contexto
[Por qué es necesario, qué problema resuelve]

## Criterios de Aceptación
- [ ] Criterio 1
- [ ] Criterio 2

## Implementación

### Archivos a modificar/crear
| Archivo | Acción | Descripción |
|---------|--------|-------------|
| `path/to/file.ts` | modificar | [qué cambio] |

### Pasos detallados

#### Paso 1: [Título]
[Descripción exacta]

```language
[código exacto]
```

### Tests requeridos
- [ ] `testName`: descripción del test

## Dependencias
- #123 (si aplica)

## Notas técnicas
[Consideraciones de arquitectura, seguridad, performance]

## Estimación
**M** - [justificación breve]
```

## Integración con Refinement Flow

Flujo actualizado por tarea:

```
3.1 Lectura de la tarea
         ↓
3.2 Consulta con agentes (Tech Lead, Security, DevOps, QA)
         ↓
3.3 ──► Invocar Spec Writer ◄──
    │   - Recibe: issue + input de agentes
    │   - Si analyzeCodebase: explora código
    │   - Genera spec completa
    │   - Si requireApproval: muestra al usuario
    │       → Usuario aprueba / pide cambios
    │   - Guarda según config (issue/md/ambos)
         ↓
3.4 Marcar como "refined"
         ↓
3.5 ¿Continuar con siguiente?
```

### Ciclo de aprobación

Si `requireApproval: true` y el usuario no aprueba:
1. Usuario indica qué ajustar
2. Spec Writer regenera con feedback
3. Ciclo hasta aprobación

## Archivos a Crear

```
agents/spec-writer.md              # Definición del agente
templates/spec-template.md         # Template default de specs
```

## Archivos a Modificar

```
schemas/scrum-claude.schema.json   # Agregar sección specWriter
workflows/refinement-flow.md       # Integrar invocación del Spec Writer
```

## Dependencias

- GitHub CLI (`gh`) para actualizar issues
- Acceso de lectura al codebase

## Comandos gh

```bash
# Actualizar body del issue
gh issue edit {issue-number} --body "$(cat spec-content.md)"

# Leer issue actual
gh issue view {issue-number} --json body,title
```
