import type { RouteRecordRaw } from 'vue-router'

export const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'kanban',
    component: () => import('./views/KanbanView.vue'),
    meta: { title: 'Kanban Board' },
  },
  {
    path: '/backlog',
    name: 'backlog',
    component: () => import('./views/BacklogView.vue'),
    meta: { title: 'Backlog' },
  },
  {
    path: '/sprints',
    name: 'sprints',
    component: () => import('./views/SprintsView.vue'),
    meta: { title: 'Sprints' },
  },
  {
    path: '/metrics',
    name: 'metrics',
    component: () => import('./views/MetricsView.vue'),
    meta: { title: 'Metrics' },
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/',
  },
]
