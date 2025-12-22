# Scrum Claude UI Design

**Date**: 2025-12-22
**Status**: Draft
**Author**: Claude

---

## Summary

Mini Jira local built with Vue 3 + Shadcn + Tailwind that visualizes YAML files from `.scrum-claude/` directory.

---

## Architecture

- Standalone CLI `scrum-claude ui` installable globally via npm
- Also accessible via `/agile:ui` in the Claude Code plugin
- Express server serving static Vue build + REST API + WebSocket
- File watcher (Chokidar) that detects changes and notifies via WebSocket
- Reuses existing LocalBackend

---

## User Experience

```bash
npm install -g scrum-claude
scrum-claude ui              # Default port 5173
scrum-claude ui --port 3000  # Custom port
scrum-claude ui --no-open    # Don't open browser
```

- Detects `.scrum-claude/` in current directory
- Friendly error if it doesn't exist

---

## Package Structure

```
packages/ui/
├── bin/cli.js
├── package.json
├── src/
│   ├── server/           # Express + Chokidar + WebSocket
│   └── client/           # Vue App
└── dist/                 # Build (included in npm)
```

---

## Views

1. **Kanban** - Board with columns by status, drag & drop
2. **Backlog** - Issues without sprint, sort by priority
3. **Sprints** - Sprint list, create, planning
4. **Metrics** - Velocity chart, burndown
5. **Issue Modal** - Issue CRUD

---

## Feature Roadmap

### Phase 1 - MVP

- Kanban with drag & drop
- Backlog with sorting
- Issue CRUD (modal)
- Sprint management
- Dark theme
- Change notifications/toasts
- Markdown preview in descriptions

### Phase 2 - Power User

- Quick Actions (⌘K)
- Persistent filters
- Activity Feed
- Metrics and velocity charts

### Phase 3 - Polish

- Timeline/Gantt view
- Ceremonies view
- CSV/JSON export
- Complete keyboard shortcuts

---

## REST API

```
GET    /api/board
GET    /api/issues
GET    /api/issues/:number
POST   /api/issues
PATCH  /api/issues/:number
DELETE /api/issues/:number
POST   /api/issues/:number/move

GET    /api/sprints
GET    /api/sprints/:number
POST   /api/sprints
PATCH  /api/sprints/:number

GET    /api/state
GET    /api/velocity
GET    /api/events

WebSocket /ws
```

---

## WebSocket Events

```typescript
{ type: 'issue_updated', issue: {...} }
{ type: 'issue_created', issue: {...} }
{ type: 'issue_moved', number: 1, from: 'Todo', to: 'Done' }
{ type: 'sprint_updated', sprint: {...} }
{ type: 'full_refresh' }
```

---

## Tech Stack

### Backend

- express
- ws
- chokidar
- open
- commander

### Frontend

- vue 3.5+
- vite
- shadcn-vue
- tailwindcss
- @vueuse/core
- vue-router
- @tanstack/vue-query
- vuedraggable
- marked
- chart.js + vue-chartjs

### Dev

- typescript
- tsup
- vitest

---

## Visual Style

Minimalist Linear-style - clean, spacious, few colors, focus on content.

---

## File Structure

```
packages/ui/
├── bin/cli.js
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
├── src/
│   ├── server/
│   │   ├── index.ts
│   │   ├── api.ts
│   │   ├── watcher.ts
│   │   └── local-backend.ts
│   └── client/
│       ├── index.html
│       ├── main.ts
│       ├── App.vue
│       ├── router.ts
│       ├── views/
│       │   ├── KanbanView.vue
│       │   ├── BacklogView.vue
│       │   ├── SprintsView.vue
│       │   └── MetricsView.vue
│       ├── components/
│       │   ├── IssueCard.vue
│       │   ├── IssueModal.vue
│       │   ├── SprintCard.vue
│       │   ├── ActivityFeed.vue
│       │   ├── CommandPalette.vue
│       │   └── ...
│       └── composables/
│           ├── useBoard.ts
│           ├── useWebSocket.ts
│           └── useFilters.ts
└── dist/
```
