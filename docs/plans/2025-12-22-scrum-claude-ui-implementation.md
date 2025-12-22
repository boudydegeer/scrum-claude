# Scrum-Claude UI - Fase 1 MVP Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Crear CLI `scrum-claude ui` que sirva una UI Vue 3 para visualizar y gestionar issues/sprints de archivos YAML locales.

**Architecture:** CLI standalone con Express que sirve build estatico de Vue + API REST + WebSocket para file watching. Reutiliza LocalBackend existente.

**Tech Stack:** Vue 3.5, Vite, Shadcn-vue, Tailwind, Express, Chokidar, ws, Commander, TypeScript

**Fase 1 MVP incluye:**
- Kanban con drag & drop
- Backlog con ordenacion
- CRUD de issues
- Gestion de sprints
- Tema oscuro
- Notificaciones de cambios
- Markdown preview

---

## Task 1: Crear estructura de carpetas

**Files:**
- Create: `packages/ui/package.json`
- Create: `packages/ui/tsconfig.json`
- Create: `packages/ui/.gitignore`

**Step 1: Crear directorio y package.json**

```bash
mkdir -p packages/ui/src/{server,client/{views,components,composables,styles,lib}}
mkdir -p packages/ui/bin
```

`packages/ui/package.json`:

```json
{
  "name": "@scrum-claude/ui",
  "version": "0.1.0",
  "description": "Web UI for Scrum Claude - Local Jira-like interface for YAML-based project management",
  "type": "module",
  "bin": {
    "scrum-claude": "./bin/cli.js"
  },
  "main": "./dist/server/index.js",
  "scripts": {
    "dev": "vite",
    "dev:server": "tsx watch src/server/index.ts",
    "build": "npm run build:client && npm run build:server",
    "build:client": "vite build",
    "build:server": "tsup src/server/index.ts --format esm --dts --outDir dist/server",
    "start": "node dist/server/index.js",
    "preview": "vite preview",
    "typecheck": "vue-tsc --noEmit",
    "lint": "eslint src --ext .ts,.vue",
    "test": "vitest"
  },
  "dependencies": {
    "express": "^4.21.2",
    "ws": "^8.18.0",
    "chokidar": "^4.0.3",
    "open": "^10.1.0",
    "commander": "^12.1.0",
    "yaml": "^2.7.0",
    "glob": "^11.0.0"
  },
  "devDependencies": {
    "@types/express": "^5.0.0",
    "@types/node": "^22.10.2",
    "@types/ws": "^8.5.13",
    "@vitejs/plugin-vue": "^5.2.1",
    "@vueuse/core": "^12.3.0",
    "@tanstack/vue-query": "^5.64.1",
    "autoprefixer": "^10.4.20",
    "chart.js": "^4.4.7",
    "class-variance-authority": "^0.7.1",
    "clsx": "^2.1.1",
    "lucide-vue-next": "^0.468.0",
    "marked": "^15.0.4",
    "postcss": "^8.4.49",
    "radix-vue": "^1.9.11",
    "tailwind-merge": "^2.6.0",
    "tailwindcss": "^3.4.17",
    "tailwindcss-animate": "^1.0.7",
    "tsup": "^8.3.5",
    "tsx": "^4.19.2",
    "typescript": "^5.7.2",
    "vite": "^6.0.5",
    "vitest": "^2.1.8",
    "vue": "^3.5.13",
    "vue-chartjs": "^5.3.2",
    "vue-router": "^4.5.0",
    "vue-tsc": "^2.2.0",
    "vuedraggable": "^4.1.0"
  },
  "peerDependencies": {
    "vue": "^3.5.0"
  },
  "engines": {
    "node": ">=18.0.0"
  },
  "files": [
    "bin",
    "dist"
  ],
  "keywords": [
    "scrum",
    "agile",
    "project-management",
    "kanban",
    "vue",
    "cli"
  ],
  "license": "MIT"
}
```

**Step 2: Crear tsconfig.json**

`packages/ui/tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "preserve",
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/client/*"],
      "@server/*": ["src/server/*"]
    },
    "types": ["node", "vite/client"]
  },
  "include": [
    "src/**/*.ts",
    "src/**/*.tsx",
    "src/**/*.vue",
    "vite.config.ts"
  ],
  "exclude": ["node_modules", "dist"]
}
```

**Step 3: Crear .gitignore**

`packages/ui/.gitignore`:

```
# Dependencies
node_modules/

# Build output
dist/

# Vite
.vite/

# IDE
.idea/
*.swp
*.swo
.vscode/

# OS
.DS_Store
Thumbs.db

# Logs
*.log
npm-debug.log*

# Environment
.env
.env.local
.env.*.local

# Test coverage
coverage/
```

**Step 4: Commit**

```bash
git add packages/ui/
git commit -m "feat(ui): initialize package structure with dependencies"
```

---

## Task 2: Configurar Vite y Tailwind

**Files:**
- Create: `packages/ui/vite.config.ts`
- Create: `packages/ui/tailwind.config.js`
- Create: `packages/ui/postcss.config.js`
- Create: `packages/ui/src/client/styles/globals.css`

**Step 1: Crear vite.config.ts**

`packages/ui/vite.config.ts`:

```typescript
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'

export default defineConfig({
  plugins: [vue()],
  root: 'src/client',
  publicDir: 'public',
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src/client'),
      '@server': resolve(__dirname, 'src/server'),
    },
  },
  build: {
    outDir: '../../dist/client',
    emptyOutDir: true,
    rollupOptions: {
      input: resolve(__dirname, 'src/client/index.html'),
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
      '/ws': {
        target: 'ws://localhost:3000',
        ws: true,
      },
    },
  },
})
```

**Step 2: Crear tailwind.config.js**

`packages/ui/tailwind.config.js`:

```javascript
/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    './src/client/index.html',
    './src/client/**/*.{vue,js,ts,jsx,tsx}',
  ],
  theme: {
    container: {
      center: true,
      padding: '2rem',
      screens: {
        '2xl': '1400px',
      },
    },
    extend: {
      colors: {
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      keyframes: {
        'accordion-down': {
          from: { height: '0' },
          to: { height: 'var(--radix-accordion-content-height)' },
        },
        'accordion-up': {
          from: { height: 'var(--radix-accordion-content-height)' },
          to: { height: '0' },
        },
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
}
```

**Step 3: Crear postcss.config.js**

`packages/ui/postcss.config.js`:

```javascript
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}
```

**Step 4: Crear globals.css**

`packages/ui/src/client/styles/globals.css`:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 240 10% 3.9%;
    --card: 0 0% 100%;
    --card-foreground: 240 10% 3.9%;
    --popover: 0 0% 100%;
    --popover-foreground: 240 10% 3.9%;
    --primary: 240 5.9% 10%;
    --primary-foreground: 0 0% 98%;
    --secondary: 240 4.8% 95.9%;
    --secondary-foreground: 240 5.9% 10%;
    --muted: 240 4.8% 95.9%;
    --muted-foreground: 240 3.8% 46.1%;
    --accent: 240 4.8% 95.9%;
    --accent-foreground: 240 5.9% 10%;
    --destructive: 0 84.2% 60.2%;
    --destructive-foreground: 0 0% 98%;
    --border: 240 5.9% 90%;
    --input: 240 5.9% 90%;
    --ring: 240 5.9% 10%;
    --radius: 0.5rem;
  }

  .dark {
    --background: 240 10% 3.9%;
    --foreground: 0 0% 98%;
    --card: 240 10% 3.9%;
    --card-foreground: 0 0% 98%;
    --popover: 240 10% 3.9%;
    --popover-foreground: 0 0% 98%;
    --primary: 0 0% 98%;
    --primary-foreground: 240 5.9% 10%;
    --secondary: 240 3.7% 15.9%;
    --secondary-foreground: 0 0% 98%;
    --muted: 240 3.7% 15.9%;
    --muted-foreground: 240 5% 64.9%;
    --accent: 240 3.7% 15.9%;
    --accent-foreground: 0 0% 98%;
    --destructive: 0 62.8% 30.6%;
    --destructive-foreground: 0 0% 98%;
    --border: 240 3.7% 15.9%;
    --input: 240 3.7% 15.9%;
    --ring: 240 4.9% 83.9%;
  }
}

@layer base {
  * {
    @apply border-border;
  }

  body {
    @apply bg-background text-foreground;
    font-feature-settings: "rlig" 1, "calt" 1;
  }
}

/* Scrollbar styling for dark mode */
.dark ::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

.dark ::-webkit-scrollbar-track {
  background: hsl(240 3.7% 15.9%);
}

.dark ::-webkit-scrollbar-thumb {
  background: hsl(240 5% 34%);
  border-radius: 4px;
}

.dark ::-webkit-scrollbar-thumb:hover {
  background: hsl(240 5% 44%);
}

/* Transition for theme switching */
html {
  transition: background-color 0.3s ease, color 0.3s ease;
}
```

**Step 5: Commit**

```bash
git add packages/ui/
git commit -m "feat(ui): configure Vite, Tailwind and PostCSS"
```

---

## Task 3: Setup Shadcn-vue

**Files:**
- Create: `packages/ui/components.json`
- Create: `packages/ui/src/client/lib/utils.ts`

**Step 1: Crear components.json**

`packages/ui/components.json`:

```json
{
  "$schema": "https://shadcn-vue.com/schema.json",
  "style": "default",
  "typescript": true,
  "tailwind": {
    "config": "tailwind.config.js",
    "css": "src/client/styles/globals.css",
    "baseColor": "neutral",
    "cssVariables": true
  },
  "framework": "vite",
  "aliases": {
    "components": "@/components",
    "utils": "@/lib/utils",
    "composables": "@/composables",
    "lib": "@/lib"
  }
}
```

**Step 2: Crear utils.ts con cn helper**

`packages/ui/src/client/lib/utils.ts`:

```typescript
import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

/**
 * Utility function to merge Tailwind CSS classes
 * Combines clsx for conditional classes with tailwind-merge for deduplication
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs))
}

/**
 * Format a date to a human-readable string
 */
export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

/**
 * Format a date to relative time (e.g., "2 hours ago")
 */
export function formatRelativeTime(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  const now = new Date()
  const diffMs = now.getTime() - d.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMins / 60)
  const diffDays = Math.floor(diffHours / 24)

  if (diffMins < 1) return 'just now'
  if (diffMins < 60) return `${diffMins}m ago`
  if (diffHours < 24) return `${diffHours}h ago`
  if (diffDays < 7) return `${diffDays}d ago`
  return formatDate(d)
}

/**
 * Capitalize first letter of a string
 */
export function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase()
}

/**
 * Generate a unique ID
 */
export function generateId(): string {
  return Math.random().toString(36).substring(2, 9)
}

/**
 * Debounce a function
 */
export function debounce<T extends (...args: unknown[]) => unknown>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout>
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId)
    timeoutId = setTimeout(() => fn(...args), delay)
  }
}
```

**Step 3: Commit**

```bash
git add packages/ui/
git commit -m "feat(ui): setup shadcn-vue configuration and utils"
```

---

## Task 4: Crear estructura base del cliente Vue

**Files:**
- Create: `packages/ui/src/client/index.html`
- Create: `packages/ui/src/client/main.ts`
- Create: `packages/ui/src/client/App.vue`
- Create: `packages/ui/src/client/router.ts`
- Create: `packages/ui/src/client/views/KanbanView.vue`
- Create: `packages/ui/src/client/views/BacklogView.vue`
- Create: `packages/ui/src/client/views/SprintsView.vue`
- Create: `packages/ui/src/client/views/MetricsView.vue`

**Step 1: Crear index.html**

`packages/ui/src/client/index.html`:

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="description" content="Scrum Claude UI - Local Jira-like interface for YAML-based project management" />
    <title>Scrum Claude</title>
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <script>
      // Apply dark mode before page render to prevent flash
      if (localStorage.getItem('theme') === 'dark' ||
          (!localStorage.getItem('theme') && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
        document.documentElement.classList.add('dark')
      }
    </script>
  </head>
  <body class="min-h-screen antialiased">
    <div id="app"></div>
    <script type="module" src="/main.ts"></script>
  </body>
</html>
```

**Step 2: Crear main.ts**

`packages/ui/src/client/main.ts`:

```typescript
import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import { VueQueryPlugin, QueryClient } from '@tanstack/vue-query'
import App from './App.vue'
import { routes } from './router'
import './styles/globals.css'

// Create router instance
const router = createRouter({
  history: createWebHistory(),
  routes,
})

// Create Vue Query client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5000,
      refetchOnWindowFocus: false,
    },
  },
})

// Create and mount app
const app = createApp(App)

app.use(router)
app.use(VueQueryPlugin, { queryClient })

app.mount('#app')
```

**Step 3: Crear App.vue**

`packages/ui/src/client/App.vue`:

```vue
<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { RouterLink, RouterView, useRoute } from 'vue-router'
import {
  LayoutDashboard,
  ListTodo,
  Zap,
  BarChart3,
  Moon,
  Sun,
  Menu,
  X,
} from 'lucide-vue-next'
import { cn } from '@/lib/utils'

const route = useRoute()
const isDark = ref(false)
const isMobileMenuOpen = ref(false)

const navigation = [
  { name: 'Kanban', to: '/', icon: LayoutDashboard },
  { name: 'Backlog', to: '/backlog', icon: ListTodo },
  { name: 'Sprints', to: '/sprints', icon: Zap },
  { name: 'Metrics', to: '/metrics', icon: BarChart3 },
]

onMounted(() => {
  isDark.value = document.documentElement.classList.contains('dark')
})

function toggleTheme() {
  isDark.value = !isDark.value
  document.documentElement.classList.toggle('dark', isDark.value)
  localStorage.setItem('theme', isDark.value ? 'dark' : 'light')
}

function isActiveRoute(path: string): boolean {
  if (path === '/') {
    return route.path === '/'
  }
  return route.path.startsWith(path)
}
</script>

<template>
  <div class="flex h-screen overflow-hidden bg-background">
    <!-- Sidebar -->
    <aside
      :class="cn(
        'fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r bg-card transition-transform duration-200 lg:static lg:translate-x-0',
        isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
      )"
    >
      <!-- Logo -->
      <div class="flex h-16 items-center gap-2 border-b px-6">
        <Zap class="h-6 w-6 text-primary" />
        <span class="text-lg font-semibold">Scrum Claude</span>
      </div>

      <!-- Navigation -->
      <nav class="flex-1 space-y-1 p-4">
        <RouterLink
          v-for="item in navigation"
          :key="item.name"
          :to="item.to"
          :class="cn(
            'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
            isActiveRoute(item.to)
              ? 'bg-primary text-primary-foreground'
              : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
          )"
          @click="isMobileMenuOpen = false"
        >
          <component :is="item.icon" class="h-4 w-4" />
          {{ item.name }}
        </RouterLink>
      </nav>

      <!-- Theme toggle -->
      <div class="border-t p-4">
        <button
          class="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
          @click="toggleTheme"
        >
          <Moon v-if="isDark" class="h-4 w-4" />
          <Sun v-else class="h-4 w-4" />
          {{ isDark ? 'Dark Mode' : 'Light Mode' }}
        </button>
      </div>
    </aside>

    <!-- Mobile menu overlay -->
    <div
      v-if="isMobileMenuOpen"
      class="fixed inset-0 z-40 bg-black/50 lg:hidden"
      @click="isMobileMenuOpen = false"
    />

    <!-- Main content -->
    <div class="flex flex-1 flex-col overflow-hidden">
      <!-- Mobile header -->
      <header class="flex h-16 items-center gap-4 border-b px-4 lg:hidden">
        <button
          class="rounded-md p-2 hover:bg-accent"
          @click="isMobileMenuOpen = !isMobileMenuOpen"
        >
          <Menu v-if="!isMobileMenuOpen" class="h-5 w-5" />
          <X v-else class="h-5 w-5" />
        </button>
        <div class="flex items-center gap-2">
          <Zap class="h-5 w-5 text-primary" />
          <span class="font-semibold">Scrum Claude</span>
        </div>
      </header>

      <!-- Page content -->
      <main class="flex-1 overflow-auto p-6">
        <RouterView />
      </main>
    </div>
  </div>
</template>
```

**Step 4: Crear router.ts**

`packages/ui/src/client/router.ts`:

```typescript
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
```

**Step 5: Crear placeholder views**

`packages/ui/src/client/views/KanbanView.vue`:

```vue
<script setup lang="ts">
import { LayoutDashboard } from 'lucide-vue-next'
</script>

<template>
  <div class="space-y-6">
    <div class="flex items-center gap-3">
      <LayoutDashboard class="h-6 w-6 text-muted-foreground" />
      <h1 class="text-2xl font-bold">Kanban Board</h1>
    </div>

    <div class="rounded-lg border bg-card p-8 text-center">
      <p class="text-muted-foreground">
        Kanban board with drag & drop will be implemented here.
      </p>
    </div>
  </div>
</template>
```

`packages/ui/src/client/views/BacklogView.vue`:

```vue
<script setup lang="ts">
import { ListTodo } from 'lucide-vue-next'
</script>

<template>
  <div class="space-y-6">
    <div class="flex items-center gap-3">
      <ListTodo class="h-6 w-6 text-muted-foreground" />
      <h1 class="text-2xl font-bold">Backlog</h1>
    </div>

    <div class="rounded-lg border bg-card p-8 text-center">
      <p class="text-muted-foreground">
        Backlog view with issue list and sorting will be implemented here.
      </p>
    </div>
  </div>
</template>
```

`packages/ui/src/client/views/SprintsView.vue`:

```vue
<script setup lang="ts">
import { Zap } from 'lucide-vue-next'
</script>

<template>
  <div class="space-y-6">
    <div class="flex items-center gap-3">
      <Zap class="h-6 w-6 text-muted-foreground" />
      <h1 class="text-2xl font-bold">Sprints</h1>
    </div>

    <div class="rounded-lg border bg-card p-8 text-center">
      <p class="text-muted-foreground">
        Sprint management view will be implemented here.
      </p>
    </div>
  </div>
</template>
```

`packages/ui/src/client/views/MetricsView.vue`:

```vue
<script setup lang="ts">
import { BarChart3 } from 'lucide-vue-next'
</script>

<template>
  <div class="space-y-6">
    <div class="flex items-center gap-3">
      <BarChart3 class="h-6 w-6 text-muted-foreground" />
      <h1 class="text-2xl font-bold">Metrics</h1>
    </div>

    <div class="rounded-lg border bg-card p-8 text-center">
      <p class="text-muted-foreground">
        Velocity charts and burndown will be implemented here.
      </p>
    </div>
  </div>
</template>
```

**Step 6: Commit**

```bash
git add packages/ui/
git commit -m "feat(ui): create Vue app base structure with router and placeholder views"
```

---

## Task 5: Crear CLI entry point

**Files:**
- Create: `packages/ui/bin/cli.js`
- Create: `packages/ui/src/server/index.ts`

**Step 1: Crear bin/cli.js**

`packages/ui/bin/cli.js`:

```javascript
#!/usr/bin/env node

// CLI entry point for scrum-claude ui
// This file bootstraps the TypeScript server

import('../dist/server/index.js').catch((err) => {
  console.error('Failed to start Scrum Claude UI:', err.message);
  process.exit(1);
});
```

**Step 2: Crear src/server/index.ts**

`packages/ui/src/server/index.ts`:

```typescript
import { Command } from 'commander';
import * as fs from 'fs';
import * as path from 'path';
import open from 'open';
import { startServer } from './server.js';

const program = new Command();

/**
 * Find .scrum-claude directory by walking up from cwd
 */
function findScrumClaudeDir(): string | null {
  let currentDir = process.cwd();
  const root = path.parse(currentDir).root;

  while (currentDir !== root) {
    const scrumClaudePath = path.join(currentDir, '.scrum-claude');
    if (fs.existsSync(scrumClaudePath) && fs.statSync(scrumClaudePath).isDirectory()) {
      return scrumClaudePath;
    }
    currentDir = path.dirname(currentDir);
  }

  return null;
}

/**
 * Initialize a new .scrum-claude directory
 */
function initializeScrumClaudeDir(targetPath: string): void {
  const dirs = ['issues', 'sprints'];

  fs.mkdirSync(targetPath, { recursive: true });

  for (const dir of dirs) {
    fs.mkdirSync(path.join(targetPath, dir), { recursive: true });
  }

  // Create default config.yaml
  const configPath = path.join(targetPath, 'config.yaml');
  if (!fs.existsSync(configPath)) {
    const defaultConfig = `# Scrum Claude Configuration
workflow:
  statuses:
    Backlog:
      transitions: [Todo, In Progress]
    Todo:
      transitions: [In Progress, Backlog]
    In Progress:
      transitions: [Review, Todo, Blocked]
    Blocked:
      transitions: [In Progress, Todo]
    Review:
      transitions: [Done, In Progress]
    Done:
      transitions: [Backlog]
`;
    fs.writeFileSync(configPath, defaultConfig, 'utf-8');
  }

  // Create default state.yaml
  const statePath = path.join(targetPath, 'state.yaml');
  if (!fs.existsSync(statePath)) {
    const defaultState = `# Scrum Claude State
currentSprint: 1
sprintPhase: planning
lastEventId: 0
ceremonies:
  sprintPlanning:
    status: pending
  dailyStandup:
    status: pending
  sprintReview:
    status: pending
  sprintRetrospective:
    status: pending
  backlogRefinement:
    status: pending
  estimation:
    status: pending
  release:
    status: pending
events: []
velocity: []
`;
    fs.writeFileSync(statePath, defaultState, 'utf-8');
  }

  console.log(`Initialized .scrum-claude directory at ${targetPath}`);
}

program
  .name('scrum-claude')
  .description('Scrum Claude UI - Local Jira-like interface for YAML-based project management')
  .version('0.1.0');

program
  .command('ui')
  .description('Start the Scrum Claude UI server')
  .option('-p, --port <number>', 'Port to run the server on', '3000')
  .option('--no-open', 'Do not automatically open the browser')
  .option('-d, --dir <path>', 'Path to .scrum-claude directory')
  .option('--init', 'Initialize .scrum-claude directory if not found')
  .action(async (options) => {
    const port = parseInt(options.port, 10);

    // Find or use specified directory
    let scrumClaudeDir = options.dir
      ? path.resolve(options.dir)
      : findScrumClaudeDir();

    if (!scrumClaudeDir) {
      if (options.init) {
        scrumClaudeDir = path.join(process.cwd(), '.scrum-claude');
        initializeScrumClaudeDir(scrumClaudeDir);
      } else {
        console.error('Error: .scrum-claude directory not found.');
        console.error('Run from a project with .scrum-claude/ or use --init to create one.');
        process.exit(1);
      }
    }

    if (!fs.existsSync(scrumClaudeDir)) {
      if (options.init) {
        initializeScrumClaudeDir(scrumClaudeDir);
      } else {
        console.error(`Error: Directory not found: ${scrumClaudeDir}`);
        process.exit(1);
      }
    }

    console.log(`Starting Scrum Claude UI...`);
    console.log(`Using data from: ${scrumClaudeDir}`);

    try {
      const server = await startServer({ port, scrumClaudeDir });

      const url = `http://localhost:${port}`;
      console.log(`Server running at ${url}`);

      if (options.open !== false) {
        console.log('Opening browser...');
        await open(url);
      }

      // Handle graceful shutdown
      const shutdown = () => {
        console.log('\nShutting down...');
        server.close(() => {
          console.log('Server closed.');
          process.exit(0);
        });
      };

      process.on('SIGINT', shutdown);
      process.on('SIGTERM', shutdown);
    } catch (error) {
      console.error('Failed to start server:', error);
      process.exit(1);
    }
  });

program
  .command('init')
  .description('Initialize a new .scrum-claude directory in the current folder')
  .action(() => {
    const targetPath = path.join(process.cwd(), '.scrum-claude');

    if (fs.existsSync(targetPath)) {
      console.error('Error: .scrum-claude directory already exists.');
      process.exit(1);
    }

    initializeScrumClaudeDir(targetPath);
  });

program.parse();
```

**Step 3: Commit**

```bash
git add packages/ui/
git commit -m "feat(ui): add CLI entry point with commander"
```

---

## Task 6: Servidor Express basico

**Files:**
- Create: `packages/ui/src/server/server.ts`

**Step 1: Crear src/server/server.ts**

`packages/ui/src/server/server.ts`:

```typescript
import express, { Express, Request, Response, NextFunction } from 'express';
import * as path from 'path';
import * as fs from 'fs';
import { fileURLToPath } from 'url';
import { Server as HttpServer } from 'http';
import { createApiRouter } from './api.js';
import { createWatcher } from './watcher.js';
import { createBackend } from './backend.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export interface ServerOptions {
  port: number;
  scrumClaudeDir: string;
}

export interface ServerInstance extends HttpServer {
  shutdown: () => Promise<void>;
}

/**
 * Start the Express server with API routes and static file serving
 */
export async function startServer(options: ServerOptions): Promise<ServerInstance> {
  const { port, scrumClaudeDir } = options;

  const app: Express = express();

  // Middleware
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // CORS for development
  app.use((req: Request, res: Response, next: NextFunction) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');

    if (req.method === 'OPTIONS') {
      res.sendStatus(204);
      return;
    }
    next();
  });

  // Create backend instance
  const backend = await createBackend(scrumClaudeDir);

  // API routes
  const apiRouter = createApiRouter(backend);
  app.use('/api', apiRouter);

  // Health check endpoint
  app.get('/health', (req: Request, res: Response) => {
    res.json({
      status: 'ok',
      scrumClaudeDir,
      timestamp: new Date().toISOString()
    });
  });

  // Serve static files from dist/client in production
  const clientDistPath = path.resolve(__dirname, '../client');

  if (fs.existsSync(clientDistPath)) {
    app.use(express.static(clientDistPath));

    // SPA fallback - serve index.html for all non-API routes
    app.get('*', (req: Request, res: Response) => {
      if (!req.path.startsWith('/api')) {
        res.sendFile(path.join(clientDistPath, 'index.html'));
      }
    });
  } else {
    // Development mode - inform that Vite should be used
    app.get('/', (req: Request, res: Response) => {
      res.send(`
        <html>
          <head><title>Scrum Claude UI - Development</title></head>
          <body style="font-family: system-ui; padding: 2rem; max-width: 600px; margin: 0 auto;">
            <h1>Scrum Claude UI</h1>
            <p>Client assets not found. In development mode, run:</p>
            <pre style="background: #f4f4f4; padding: 1rem; border-radius: 4px;">npm run dev</pre>
            <p>This will start the Vite dev server with hot reload.</p>
            <hr>
            <p>API is available at <a href="/api/board">/api/board</a></p>
            <p>Health check at <a href="/health">/health</a></p>
          </body>
        </html>
      `);
    });
  }

  // Error handling middleware
  app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
    console.error('Server error:', err);
    res.status(500).json({
      error: 'Internal server error',
      message: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  });

  // Create HTTP server
  const server = app.listen(port) as ServerInstance;

  // Setup WebSocket and file watcher
  const { cleanup: watcherCleanup } = createWatcher(server, scrumClaudeDir, backend);

  // Add shutdown method
  server.shutdown = async () => {
    await watcherCleanup();
    return new Promise((resolve) => {
      server.close(() => resolve());
    });
  };

  return server;
}
```

**Step 2: Commit**

```bash
git add packages/ui/
git commit -m "feat(ui): add Express server with static file serving"
```

---

## Task 7: Integrar LocalBackend

**Files:**
- Create: `packages/ui/src/server/backend.ts`

**Step 1: Crear src/server/backend.ts**

`packages/ui/src/server/backend.ts`:

```typescript
/**
 * Backend adapter for Scrum Claude UI
 *
 * This module wraps the LocalBackend from the MCP server to work with the UI.
 * It handles initialization, configuration loading, and provides a clean interface.
 */

import * as fs from 'fs/promises';
import * as path from 'path';
import * as os from 'os';
import { glob } from 'glob';
import * as yaml from 'yaml';

// ============================================================================
// Types (adapted from mcp-servers/github-project-watcher/src/types.ts)
// ============================================================================

export interface ProjectEvent {
  id: string;
  type: 'issue_moved' | 'issue_created' | 'issue_updated' | 'issue_closed';
  issueNumber: number;
  issueTitle: string;
  fromStatus?: string;
  toStatus?: string;
  timestamp: string;
  processed: boolean;
}

export interface ProjectIssue {
  id: string;
  number: number;
  title: string;
  status: string;
  assignee?: string;
  labels: string[];
  estimate?: number;
  priority?: string;
  sprint?: number | null;
  updatedAt: string;
  description?: string;
}

export interface BoardState {
  projectId: string;
  projectNumber: number;
  owner: string;
  issues: ProjectIssue[];
  lastPolled: string;
}

export interface VelocityData {
  sprintNumber: number;
  pointsCommitted: number;
  pointsCompleted: number;
  startDate: string;
  endDate: string;
}

// ============================================================================
// Workflow Types (adapted from mcp-servers/github-project-watcher/src/backend.ts)
// ============================================================================

export interface StatusTransition {
  transitions: string[];
}

export interface WorkflowConfig {
  statuses: Record<string, StatusTransition>;
}

export interface CeremonyStatus {
  status: 'pending' | 'in_progress' | 'completed';
  lastRun?: string;
  completedAt?: string;
  scheduledFor?: string;
}

export interface CeremoniesState {
  sprintPlanning: CeremonyStatus;
  dailyStandup: CeremonyStatus;
  sprintReview: CeremonyStatus;
  sprintRetrospective: CeremonyStatus;
  backlogRefinement: CeremonyStatus;
  estimation: CeremonyStatus;
  release: CeremonyStatus & {
    version?: string;
    targetDate?: string;
    issues?: number[];
  };
}

export interface ProcessState {
  currentSprint: number;
  sprintPhase: 'planning' | 'execution' | 'review' | 'retrospective';
  ceremonies: CeremoniesState;
}

export interface TransitionResult {
  valid: boolean;
  error?: string;
  allowedTransitions?: string[];
}

export interface CreateIssueData {
  title: string;
  description?: string;
  status?: string;
  labels?: string[];
  estimate?: number;
  priority?: string;
  sprint?: number | null;
  assignee?: string;
}

export interface SyncResult {
  issueCount: number;
  newEvents: ProjectEvent[];
}

// ============================================================================
// Sprint Types
// ============================================================================

export interface Sprint {
  number: number;
  name: string;
  goal?: string;
  startDate: string;
  endDate: string;
  status: 'planning' | 'active' | 'completed';
  velocity?: {
    committed: number;
    completed: number;
  };
}

// ============================================================================
// Backend Interface
// ============================================================================

export interface Backend {
  readonly type: 'local';
  readonly basePath: string;

  // Board operations
  getBoardState(): Promise<BoardState>;
  syncBoard(): Promise<SyncResult>;

  // Issue operations
  getIssue(issueNumber: number): Promise<ProjectIssue | null>;
  getIssueWithDescription(issueNumber: number): Promise<ProjectIssue | null>;
  createIssue(data: CreateIssueData): Promise<ProjectIssue>;
  updateIssue(issueNumber: number, data: Partial<ProjectIssue>): Promise<ProjectIssue>;
  deleteIssue(issueNumber: number): Promise<void>;
  moveIssue(issueNumber: number, toStatus: string): Promise<TransitionResult>;

  // Backlog operations
  getBacklog(): Promise<ProjectIssue[]>;
  getSprintIssues(sprintNumber: number): Promise<ProjectIssue[]>;
  assignToSprint(issueNumber: number, sprintNumber: number | null): Promise<void>;

  // Sprint operations
  getSprints(): Promise<Sprint[]>;
  getSprint(sprintNumber: number): Promise<Sprint | null>;
  createSprint(data: Omit<Sprint, 'number'>): Promise<Sprint>;
  updateSprint(sprintNumber: number, data: Partial<Sprint>): Promise<Sprint>;

  // Event operations
  getEvents(includeProcessed?: boolean): Promise<ProjectEvent[]>;
  markEventsProcessed(eventIds: string[] | 'all'): Promise<number>;

  // Velocity operations
  getVelocityData(): Promise<VelocityData[]>;
  getAverageVelocity(): Promise<number>;
  recordVelocity(data: VelocityData): Promise<void>;

  // Process state operations
  getProcessState(): Promise<ProcessState>;
  updateProcessState(updates: Partial<ProcessState>): Promise<void>;
  updateCeremony(ceremony: keyof CeremoniesState, status: Partial<CeremonyStatus>): Promise<void>;

  // Workflow operations
  validateTransition(fromStatus: string, toStatus: string): TransitionResult;
  getAllowedTransitions(fromStatus: string): string[];
  getWorkflowConfig(): WorkflowConfig;
}

// ============================================================================
// Internal Types
// ============================================================================

interface LocalState {
  currentSprint: number;
  sprintPhase: 'planning' | 'execution' | 'review' | 'retrospective';
  lastEventId: number;
  ceremonies: CeremoniesState;
  events: ProjectEvent[];
  velocity: VelocityData[];
}

interface IssueFile {
  number: number;
  title: string;
  status: string;
  assignee?: string;
  labels?: string[];
  estimate?: number;
  priority?: string;
  sprint?: number | null | 'backlog';
  createdAt: string;
  updatedAt: string;
  description?: string;
}

interface SprintFile {
  number: number;
  name: string;
  goal?: string;
  startDate: string;
  endDate: string;
  status: 'planning' | 'active' | 'completed';
  velocity?: {
    committed: number;
    completed: number;
  };
}

interface ConfigFile {
  workflow?: {
    statuses?: Record<string, { transitions: string[] }>;
  };
}

// ============================================================================
// Constants
// ============================================================================

const DEFAULT_STATE: LocalState = {
  currentSprint: 1,
  sprintPhase: 'planning',
  lastEventId: 0,
  ceremonies: {
    sprintPlanning: { status: 'pending' },
    dailyStandup: { status: 'pending' },
    sprintReview: { status: 'pending' },
    sprintRetrospective: { status: 'pending' },
    backlogRefinement: { status: 'pending' },
    estimation: { status: 'pending' },
    release: { status: 'pending' }
  },
  events: [],
  velocity: []
};

const DEFAULT_WORKFLOW: WorkflowConfig = {
  statuses: {
    'Backlog': { transitions: ['Todo', 'In Progress'] },
    'Todo': { transitions: ['In Progress', 'Backlog'] },
    'In Progress': { transitions: ['Review', 'Todo', 'Blocked'] },
    'Blocked': { transitions: ['In Progress', 'Todo'] },
    'Review': { transitions: ['Done', 'In Progress'] },
    'Done': { transitions: ['Backlog'] }
  }
};

const MAX_EVENTS = 100;
const MAX_VELOCITY_ENTRIES = 10;

// ============================================================================
// LocalBackend Implementation
// ============================================================================

class LocalBackend implements Backend {
  readonly type = 'local' as const;
  readonly basePath: string;

  private state: LocalState | null = null;
  private boardCache: BoardState | null = null;
  private workflowConfig: WorkflowConfig;

  constructor(basePath: string, workflowConfig: WorkflowConfig) {
    this.basePath = basePath;
    this.workflowConfig = workflowConfig;
  }

  // === Path Helpers ===

  private get issuesPath(): string {
    return path.join(this.basePath, 'issues');
  }

  private get sprintsPath(): string {
    return path.join(this.basePath, 'sprints');
  }

  private get statePath(): string {
    return path.join(this.basePath, 'state.yaml');
  }

  private get boardCachePath(): string {
    return path.join(this.basePath, 'board.yaml');
  }

  // === Utility Methods ===

  private slugify(title: string): string {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .substring(0, 50);
  }

  private issueFilename(number: number, title: string): string {
    const num = number.toString().padStart(3, '0');
    return `${num}-${this.slugify(title)}.yaml`;
  }

  private sprintFilename(number: number): string {
    return `${number.toString().padStart(3, '0')}-sprint.yaml`;
  }

  private async ensureDirectories(): Promise<void> {
    await fs.mkdir(this.basePath, { recursive: true });
    await fs.mkdir(this.issuesPath, { recursive: true });
    await fs.mkdir(this.sprintsPath, { recursive: true });
  }

  private async atomicWrite(filePath: string, data: string): Promise<void> {
    const tempPath = path.join(
      os.tmpdir(),
      `scrum-claude-${Date.now()}-${Math.random().toString(36).substring(7)}.tmp`
    );
    await fs.writeFile(tempPath, data, 'utf-8');
    await fs.rename(tempPath, filePath);
  }

  private async writeYaml(filePath: string, data: unknown): Promise<void> {
    const yamlStr = yaml.stringify(data, { indent: 2 });
    await this.atomicWrite(filePath, yamlStr);
  }

  private async readYaml<T>(filePath: string): Promise<T | null> {
    try {
      const content = await fs.readFile(filePath, 'utf-8');
      return yaml.parse(content) as T;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        return null;
      }
      throw error;
    }
  }

  // === State Management ===

  private async loadState(): Promise<LocalState> {
    if (this.state) {
      return this.state;
    }

    await this.ensureDirectories();
    const saved = await this.readYaml<LocalState>(this.statePath);

    if (saved) {
      this.state = {
        ...DEFAULT_STATE,
        ...saved,
        ceremonies: {
          ...DEFAULT_STATE.ceremonies,
          ...(saved.ceremonies ?? {})
        }
      };
    } else {
      this.state = { ...DEFAULT_STATE };
      await this.saveState();
    }

    return this.state;
  }

  private async saveState(): Promise<void> {
    if (!this.state) return;

    if (this.state.events.length > MAX_EVENTS) {
      this.state.events = this.state.events.slice(-MAX_EVENTS);
    }
    if (this.state.velocity.length > MAX_VELOCITY_ENTRIES) {
      this.state.velocity = this.state.velocity.slice(-MAX_VELOCITY_ENTRIES);
    }

    await this.writeYaml(this.statePath, this.state);
  }

  // === Issue File Operations ===

  private async readAllIssues(): Promise<IssueFile[]> {
    await this.ensureDirectories();

    const pattern = path.join(this.issuesPath, '*.yaml');
    const files = await glob(pattern);
    const issues: IssueFile[] = [];

    for (const file of files) {
      const issue = await this.readYaml<IssueFile>(file);
      if (issue) {
        issues.push(issue);
      }
    }

    return issues.sort((a, b) => a.number - b.number);
  }

  private async findIssueFile(issueNumber: number): Promise<string | null> {
    const pattern = path.join(this.issuesPath, `${issueNumber.toString().padStart(3, '0')}-*.yaml`);
    const files = await glob(pattern);
    return files.length > 0 ? files[0] : null;
  }

  private async readIssueFile(issueNumber: number): Promise<IssueFile | null> {
    const filePath = await this.findIssueFile(issueNumber);
    if (!filePath) return null;
    return this.readYaml<IssueFile>(filePath);
  }

  private async writeIssueFile(issue: IssueFile): Promise<void> {
    await this.ensureDirectories();
    const filename = this.issueFilename(issue.number, issue.title);
    const filePath = path.join(this.issuesPath, filename);

    const existingPath = await this.findIssueFile(issue.number);
    if (existingPath && existingPath !== filePath) {
      await fs.unlink(existingPath);
    }

    await this.writeYaml(filePath, issue);
  }

  private issueFileToProjectIssue(issueFile: IssueFile): ProjectIssue {
    return {
      id: `local-${issueFile.number}`,
      number: issueFile.number,
      title: issueFile.title,
      status: issueFile.status,
      assignee: issueFile.assignee,
      labels: issueFile.labels ?? [],
      estimate: issueFile.estimate,
      priority: issueFile.priority,
      sprint: typeof issueFile.sprint === 'number' ? issueFile.sprint : null,
      updatedAt: issueFile.updatedAt,
      description: issueFile.description
    };
  }

  private async getNextIssueNumber(): Promise<number> {
    const issues = await this.readAllIssues();
    if (issues.length === 0) return 1;
    return Math.max(...issues.map(i => i.number)) + 1;
  }

  // === Sprint File Operations ===

  private async readAllSprints(): Promise<SprintFile[]> {
    await this.ensureDirectories();

    const pattern = path.join(this.sprintsPath, '*.yaml');
    const files = await glob(pattern);
    const sprints: SprintFile[] = [];

    for (const file of files) {
      const sprint = await this.readYaml<SprintFile>(file);
      if (sprint) {
        sprints.push(sprint);
      }
    }

    return sprints.sort((a, b) => a.number - b.number);
  }

  private async readSprintFile(sprintNumber: number): Promise<SprintFile | null> {
    const filePath = path.join(this.sprintsPath, this.sprintFilename(sprintNumber));
    return this.readYaml<SprintFile>(filePath);
  }

  private async writeSprintFile(sprint: SprintFile): Promise<void> {
    await this.ensureDirectories();
    const filePath = path.join(this.sprintsPath, this.sprintFilename(sprint.number));
    await this.writeYaml(filePath, sprint);
  }

  private async getNextSprintNumber(): Promise<number> {
    const sprints = await this.readAllSprints();
    if (sprints.length === 0) return 1;
    return Math.max(...sprints.map(s => s.number)) + 1;
  }

  // === Board Cache ===

  private async regenerateBoardCache(): Promise<BoardState> {
    const issues = await this.readAllIssues();

    const boardState: BoardState = {
      projectId: 'local',
      projectNumber: 0,
      owner: 'local',
      issues: issues.map(i => this.issueFileToProjectIssue(i)),
      lastPolled: new Date().toISOString()
    };

    this.boardCache = boardState;
    await this.writeYaml(this.boardCachePath, boardState);

    return boardState;
  }

  // === Event Generation ===

  private async generateEvent(
    eventData: Omit<ProjectEvent, 'id' | 'processed'>
  ): Promise<ProjectEvent> {
    const state = await this.loadState();
    state.lastEventId++;

    const event: ProjectEvent = {
      ...eventData,
      id: `local-${state.lastEventId}`,
      processed: false
    };

    state.events.push(event);
    await this.saveState();

    return event;
  }

  // === Board Operations ===

  async getBoardState(): Promise<BoardState> {
    if (this.boardCache) {
      return this.boardCache;
    }

    const cached = await this.readYaml<BoardState>(this.boardCachePath);
    if (cached) {
      this.boardCache = cached;
      return cached;
    }

    return this.regenerateBoardCache();
  }

  async syncBoard(): Promise<SyncResult> {
    const oldState = await this.readYaml<BoardState>(this.boardCachePath);
    const newState = await this.regenerateBoardCache();
    const newEvents: ProjectEvent[] = [];

    if (oldState) {
      const oldMap = new Map(oldState.issues.map(i => [i.number, i]));
      const newMap = new Map(newState.issues.map(i => [i.number, i]));

      for (const [number, issue] of newMap) {
        if (!oldMap.has(number)) {
          const event = await this.generateEvent({
            type: 'issue_created',
            issueNumber: number,
            issueTitle: issue.title,
            toStatus: issue.status,
            timestamp: new Date().toISOString()
          });
          newEvents.push(event);
        }
      }

      for (const [number, newIssue] of newMap) {
        const oldIssue = oldMap.get(number);
        if (oldIssue) {
          if (oldIssue.status !== newIssue.status) {
            const event = await this.generateEvent({
              type: 'issue_moved',
              issueNumber: number,
              issueTitle: newIssue.title,
              fromStatus: oldIssue.status,
              toStatus: newIssue.status,
              timestamp: new Date().toISOString()
            });
            newEvents.push(event);
          } else if (oldIssue.updatedAt !== newIssue.updatedAt) {
            const event = await this.generateEvent({
              type: 'issue_updated',
              issueNumber: number,
              issueTitle: newIssue.title,
              toStatus: newIssue.status,
              timestamp: new Date().toISOString()
            });
            newEvents.push(event);
          }
        }
      }

      for (const [number, oldIssue] of oldMap) {
        if (!newMap.has(number)) {
          const event = await this.generateEvent({
            type: 'issue_closed',
            issueNumber: number,
            issueTitle: oldIssue.title,
            fromStatus: oldIssue.status,
            timestamp: new Date().toISOString()
          });
          newEvents.push(event);
        }
      }
    }

    return {
      issueCount: newState.issues.length,
      newEvents
    };
  }

  // === Issue Operations ===

  async getIssue(issueNumber: number): Promise<ProjectIssue | null> {
    const issueFile = await this.readIssueFile(issueNumber);
    if (!issueFile) return null;
    return this.issueFileToProjectIssue(issueFile);
  }

  async getIssueWithDescription(issueNumber: number): Promise<ProjectIssue | null> {
    return this.getIssue(issueNumber);
  }

  async createIssue(data: CreateIssueData): Promise<ProjectIssue> {
    const now = new Date().toISOString();
    const issueNumber = await this.getNextIssueNumber();

    const issueFile: IssueFile = {
      number: issueNumber,
      title: data.title,
      status: data.status ?? 'Backlog',
      assignee: data.assignee,
      labels: data.labels,
      estimate: data.estimate,
      priority: data.priority,
      sprint: data.sprint ?? null,
      createdAt: now,
      updatedAt: now,
      description: data.description
    };

    await this.writeIssueFile(issueFile);

    await this.generateEvent({
      type: 'issue_created',
      issueNumber: issueFile.number,
      issueTitle: issueFile.title,
      toStatus: issueFile.status,
      timestamp: now
    });

    await this.regenerateBoardCache();

    return this.issueFileToProjectIssue(issueFile);
  }

  async updateIssue(issueNumber: number, data: Partial<ProjectIssue>): Promise<ProjectIssue> {
    const existingFile = await this.readIssueFile(issueNumber);
    if (!existingFile) {
      throw new Error(`Issue #${issueNumber} not found`);
    }

    const now = new Date().toISOString();
    const updatedFile: IssueFile = {
      ...existingFile,
      title: data.title ?? existingFile.title,
      status: data.status ?? existingFile.status,
      assignee: data.assignee ?? existingFile.assignee,
      labels: data.labels ?? existingFile.labels,
      estimate: data.estimate ?? existingFile.estimate,
      priority: data.priority ?? existingFile.priority,
      description: data.description ?? existingFile.description,
      sprint: data.sprint !== undefined ? data.sprint : existingFile.sprint,
      updatedAt: now
    };

    await this.writeIssueFile(updatedFile);

    await this.generateEvent({
      type: 'issue_updated',
      issueNumber: updatedFile.number,
      issueTitle: updatedFile.title,
      fromStatus: existingFile.status,
      toStatus: updatedFile.status,
      timestamp: now
    });

    await this.regenerateBoardCache();

    return this.issueFileToProjectIssue(updatedFile);
  }

  async deleteIssue(issueNumber: number): Promise<void> {
    const filePath = await this.findIssueFile(issueNumber);
    if (!filePath) {
      throw new Error(`Issue #${issueNumber} not found`);
    }

    const issueFile = await this.readYaml<IssueFile>(filePath);

    await fs.unlink(filePath);

    if (issueFile) {
      await this.generateEvent({
        type: 'issue_closed',
        issueNumber: issueFile.number,
        issueTitle: issueFile.title,
        fromStatus: issueFile.status,
        timestamp: new Date().toISOString()
      });
    }

    await this.regenerateBoardCache();
  }

  async moveIssue(issueNumber: number, toStatus: string): Promise<TransitionResult> {
    const existingFile = await this.readIssueFile(issueNumber);
    if (!existingFile) {
      return {
        valid: false,
        error: `Issue #${issueNumber} not found`
      };
    }

    const validation = this.validateTransition(existingFile.status, toStatus);
    if (!validation.valid) {
      return validation;
    }

    const now = new Date().toISOString();
    const fromStatus = existingFile.status;

    existingFile.status = toStatus;
    existingFile.updatedAt = now;
    await this.writeIssueFile(existingFile);

    await this.generateEvent({
      type: 'issue_moved',
      issueNumber: existingFile.number,
      issueTitle: existingFile.title,
      fromStatus,
      toStatus,
      timestamp: now
    });

    await this.regenerateBoardCache();

    return { valid: true };
  }

  // === Backlog Operations ===

  async getBacklog(): Promise<ProjectIssue[]> {
    const issues = await this.readAllIssues();
    return issues
      .filter(i => i.sprint === null || i.sprint === undefined || i.sprint === 'backlog')
      .map(i => this.issueFileToProjectIssue(i));
  }

  async getSprintIssues(sprintNumber: number): Promise<ProjectIssue[]> {
    const issues = await this.readAllIssues();
    return issues
      .filter(i => i.sprint === sprintNumber)
      .map(i => this.issueFileToProjectIssue(i));
  }

  async assignToSprint(issueNumber: number, sprintNumber: number | null): Promise<void> {
    const issueFile = await this.readIssueFile(issueNumber);
    if (!issueFile) {
      throw new Error(`Issue #${issueNumber} not found`);
    }

    issueFile.sprint = sprintNumber;
    issueFile.updatedAt = new Date().toISOString();

    await this.writeIssueFile(issueFile);
    await this.regenerateBoardCache();
  }

  // === Sprint Operations ===

  async getSprints(): Promise<Sprint[]> {
    const sprints = await this.readAllSprints();
    return sprints;
  }

  async getSprint(sprintNumber: number): Promise<Sprint | null> {
    return this.readSprintFile(sprintNumber);
  }

  async createSprint(data: Omit<Sprint, 'number'>): Promise<Sprint> {
    const sprintNumber = await this.getNextSprintNumber();

    const sprint: SprintFile = {
      number: sprintNumber,
      ...data
    };

    await this.writeSprintFile(sprint);
    return sprint;
  }

  async updateSprint(sprintNumber: number, data: Partial<Sprint>): Promise<Sprint> {
    const existing = await this.readSprintFile(sprintNumber);
    if (!existing) {
      throw new Error(`Sprint #${sprintNumber} not found`);
    }

    const updated: SprintFile = {
      ...existing,
      ...data,
      number: sprintNumber // Ensure number cannot be changed
    };

    await this.writeSprintFile(updated);
    return updated;
  }

  // === Event Operations ===

  async getEvents(includeProcessed = false): Promise<ProjectEvent[]> {
    const state = await this.loadState();
    if (includeProcessed) {
      return [...state.events];
    }
    return state.events.filter(e => !e.processed);
  }

  async markEventsProcessed(eventIds: string[] | 'all'): Promise<number> {
    const state = await this.loadState();
    let count = 0;

    if (eventIds === 'all') {
      for (const event of state.events) {
        if (!event.processed) {
          event.processed = true;
          count++;
        }
      }
    } else {
      const idSet = new Set(eventIds);
      for (const event of state.events) {
        if (idSet.has(event.id) && !event.processed) {
          event.processed = true;
          count++;
        }
      }
    }

    await this.saveState();
    return count;
  }

  // === Velocity Operations ===

  async getVelocityData(): Promise<VelocityData[]> {
    const state = await this.loadState();
    return [...state.velocity];
  }

  async getAverageVelocity(): Promise<number> {
    const state = await this.loadState();
    if (state.velocity.length === 0) return 0;

    const totalCompleted = state.velocity.reduce(
      (sum, v) => sum + v.pointsCompleted,
      0
    );
    return Math.round(totalCompleted / state.velocity.length);
  }

  async recordVelocity(data: VelocityData): Promise<void> {
    const state = await this.loadState();

    const existingIndex = state.velocity.findIndex(
      v => v.sprintNumber === data.sprintNumber
    );

    if (existingIndex >= 0) {
      state.velocity[existingIndex] = data;
    } else {
      state.velocity.push(data);
    }

    state.velocity.sort((a, b) => a.sprintNumber - b.sprintNumber);
    await this.saveState();
  }

  // === Process State Operations ===

  async getProcessState(): Promise<ProcessState> {
    const state = await this.loadState();
    return {
      currentSprint: state.currentSprint,
      sprintPhase: state.sprintPhase,
      ceremonies: { ...state.ceremonies }
    };
  }

  async updateProcessState(updates: Partial<ProcessState>): Promise<void> {
    const state = await this.loadState();

    if (updates.currentSprint !== undefined) {
      state.currentSprint = updates.currentSprint;
    }
    if (updates.sprintPhase !== undefined) {
      state.sprintPhase = updates.sprintPhase;
    }
    if (updates.ceremonies) {
      state.ceremonies = {
        ...state.ceremonies,
        ...updates.ceremonies
      };
    }

    await this.saveState();
  }

  async updateCeremony(
    ceremony: keyof CeremoniesState,
    status: Partial<CeremonyStatus>
  ): Promise<void> {
    const state = await this.loadState();

    state.ceremonies[ceremony] = {
      ...state.ceremonies[ceremony],
      ...status
    } as CeremonyStatus;

    await this.saveState();
  }

  // === Workflow Operations ===

  validateTransition(fromStatus: string, toStatus: string): TransitionResult {
    const statusConfig = this.workflowConfig.statuses[fromStatus];

    if (!statusConfig) {
      return {
        valid: false,
        error: `Unknown status: ${fromStatus}`,
      };
    }

    if (!statusConfig.transitions.includes(toStatus)) {
      return {
        valid: false,
        error: `Cannot transition from '${fromStatus}' to '${toStatus}'`,
        allowedTransitions: statusConfig.transitions,
      };
    }

    return { valid: true };
  }

  getAllowedTransitions(fromStatus: string): string[] {
    const statusConfig = this.workflowConfig.statuses[fromStatus];
    return statusConfig?.transitions ?? [];
  }

  getWorkflowConfig(): WorkflowConfig {
    return this.workflowConfig;
  }
}

// ============================================================================
// Factory Function
// ============================================================================

/**
 * Create a Backend instance from a .scrum-claude directory path
 */
export async function createBackend(scrumClaudeDir: string): Promise<Backend> {
  // Load workflow config from config.yaml if it exists
  const configPath = path.join(scrumClaudeDir, 'config.yaml');
  let workflowConfig = DEFAULT_WORKFLOW;

  try {
    const content = await fs.readFile(configPath, 'utf-8');
    const config = yaml.parse(content) as ConfigFile;

    if (config?.workflow?.statuses) {
      workflowConfig = {
        statuses: config.workflow.statuses
      };
    }
  } catch (error) {
    // Use default workflow if config doesn't exist or is invalid
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
      console.warn('Warning: Could not parse config.yaml, using default workflow');
    }
  }

  return new LocalBackend(scrumClaudeDir, workflowConfig);
}
```

**Step 2: Commit**

```bash
git add packages/ui/
git commit -m "feat(ui): add LocalBackend adapter with full API"
```

---

## Task 8: Implementar API REST

**Files:**
- Create: `packages/ui/src/server/api.ts`

**Step 1: Crear src/server/api.ts**

`packages/ui/src/server/api.ts`:

```typescript
import { Router, Request, Response, NextFunction } from 'express';
import type { Backend, CreateIssueData, ProjectIssue, Sprint } from './backend.js';

/**
 * Async handler wrapper to catch errors
 */
function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<void>
) {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

/**
 * Create the API router with all endpoints
 */
export function createApiRouter(backend: Backend): Router {
  const router = Router();

  // =========================================================================
  // Board Endpoints
  // =========================================================================

  /**
   * GET /api/board
   * Get the current board state with all issues
   */
  router.get('/board', asyncHandler(async (req: Request, res: Response) => {
    const boardState = await backend.getBoardState();
    res.json(boardState);
  }));

  /**
   * POST /api/board/sync
   * Force sync/refresh the board state
   */
  router.post('/board/sync', asyncHandler(async (req: Request, res: Response) => {
    const result = await backend.syncBoard();
    res.json(result);
  }));

  // =========================================================================
  // Issue Endpoints
  // =========================================================================

  /**
   * GET /api/issues
   * Get all issues (from board state)
   */
  router.get('/issues', asyncHandler(async (req: Request, res: Response) => {
    const boardState = await backend.getBoardState();
    res.json(boardState.issues);
  }));

  /**
   * GET /api/issues/:number
   * Get a single issue by number
   */
  router.get('/issues/:number', asyncHandler(async (req: Request, res: Response) => {
    const issueNumber = parseInt(req.params.number, 10);

    if (isNaN(issueNumber)) {
      res.status(400).json({ error: 'Invalid issue number' });
      return;
    }

    const issue = await backend.getIssueWithDescription(issueNumber);

    if (!issue) {
      res.status(404).json({ error: `Issue #${issueNumber} not found` });
      return;
    }

    res.json(issue);
  }));

  /**
   * POST /api/issues
   * Create a new issue
   */
  router.post('/issues', asyncHandler(async (req: Request, res: Response) => {
    const data: CreateIssueData = req.body;

    if (!data.title || typeof data.title !== 'string') {
      res.status(400).json({ error: 'Title is required' });
      return;
    }

    const issue = await backend.createIssue(data);
    res.status(201).json(issue);
  }));

  /**
   * PATCH /api/issues/:number
   * Update an existing issue
   */
  router.patch('/issues/:number', asyncHandler(async (req: Request, res: Response) => {
    const issueNumber = parseInt(req.params.number, 10);

    if (isNaN(issueNumber)) {
      res.status(400).json({ error: 'Invalid issue number' });
      return;
    }

    const data: Partial<ProjectIssue> = req.body;

    try {
      const issue = await backend.updateIssue(issueNumber, data);
      res.json(issue);
    } catch (error) {
      if ((error as Error).message.includes('not found')) {
        res.status(404).json({ error: (error as Error).message });
        return;
      }
      throw error;
    }
  }));

  /**
   * DELETE /api/issues/:number
   * Delete an issue
   */
  router.delete('/issues/:number', asyncHandler(async (req: Request, res: Response) => {
    const issueNumber = parseInt(req.params.number, 10);

    if (isNaN(issueNumber)) {
      res.status(400).json({ error: 'Invalid issue number' });
      return;
    }

    try {
      await backend.deleteIssue(issueNumber);
      res.status(204).send();
    } catch (error) {
      if ((error as Error).message.includes('not found')) {
        res.status(404).json({ error: (error as Error).message });
        return;
      }
      throw error;
    }
  }));

  /**
   * POST /api/issues/:number/move
   * Move an issue to a new status
   */
  router.post('/issues/:number/move', asyncHandler(async (req: Request, res: Response) => {
    const issueNumber = parseInt(req.params.number, 10);

    if (isNaN(issueNumber)) {
      res.status(400).json({ error: 'Invalid issue number' });
      return;
    }

    const { status } = req.body;

    if (!status || typeof status !== 'string') {
      res.status(400).json({ error: 'Status is required' });
      return;
    }

    const result = await backend.moveIssue(issueNumber, status);

    if (!result.valid) {
      res.status(400).json({
        error: result.error,
        allowedTransitions: result.allowedTransitions
      });
      return;
    }

    res.json({ success: true });
  }));

  /**
   * POST /api/issues/:number/assign-sprint
   * Assign an issue to a sprint (or backlog)
   */
  router.post('/issues/:number/assign-sprint', asyncHandler(async (req: Request, res: Response) => {
    const issueNumber = parseInt(req.params.number, 10);

    if (isNaN(issueNumber)) {
      res.status(400).json({ error: 'Invalid issue number' });
      return;
    }

    const { sprint } = req.body;
    const sprintNumber = sprint === null ? null : parseInt(sprint, 10);

    if (sprint !== null && isNaN(sprintNumber as number)) {
      res.status(400).json({ error: 'Invalid sprint number' });
      return;
    }

    try {
      await backend.assignToSprint(issueNumber, sprintNumber);
      res.json({ success: true });
    } catch (error) {
      if ((error as Error).message.includes('not found')) {
        res.status(404).json({ error: (error as Error).message });
        return;
      }
      throw error;
    }
  }));

  // =========================================================================
  // Backlog Endpoints
  // =========================================================================

  /**
   * GET /api/backlog
   * Get all issues in the backlog (not assigned to a sprint)
   */
  router.get('/backlog', asyncHandler(async (req: Request, res: Response) => {
    const issues = await backend.getBacklog();
    res.json(issues);
  }));

  // =========================================================================
  // Sprint Endpoints
  // =========================================================================

  /**
   * GET /api/sprints
   * Get all sprints
   */
  router.get('/sprints', asyncHandler(async (req: Request, res: Response) => {
    const sprints = await backend.getSprints();
    res.json(sprints);
  }));

  /**
   * GET /api/sprints/:number
   * Get a single sprint by number
   */
  router.get('/sprints/:number', asyncHandler(async (req: Request, res: Response) => {
    const sprintNumber = parseInt(req.params.number, 10);

    if (isNaN(sprintNumber)) {
      res.status(400).json({ error: 'Invalid sprint number' });
      return;
    }

    const sprint = await backend.getSprint(sprintNumber);

    if (!sprint) {
      res.status(404).json({ error: `Sprint #${sprintNumber} not found` });
      return;
    }

    res.json(sprint);
  }));

  /**
   * GET /api/sprints/:number/issues
   * Get all issues assigned to a sprint
   */
  router.get('/sprints/:number/issues', asyncHandler(async (req: Request, res: Response) => {
    const sprintNumber = parseInt(req.params.number, 10);

    if (isNaN(sprintNumber)) {
      res.status(400).json({ error: 'Invalid sprint number' });
      return;
    }

    const issues = await backend.getSprintIssues(sprintNumber);
    res.json(issues);
  }));

  /**
   * POST /api/sprints
   * Create a new sprint
   */
  router.post('/sprints', asyncHandler(async (req: Request, res: Response) => {
    const data: Omit<Sprint, 'number'> = req.body;

    if (!data.name || typeof data.name !== 'string') {
      res.status(400).json({ error: 'Sprint name is required' });
      return;
    }

    if (!data.startDate || !data.endDate) {
      res.status(400).json({ error: 'Start and end dates are required' });
      return;
    }

    const sprint = await backend.createSprint(data);
    res.status(201).json(sprint);
  }));

  /**
   * PATCH /api/sprints/:number
   * Update an existing sprint
   */
  router.patch('/sprints/:number', asyncHandler(async (req: Request, res: Response) => {
    const sprintNumber = parseInt(req.params.number, 10);

    if (isNaN(sprintNumber)) {
      res.status(400).json({ error: 'Invalid sprint number' });
      return;
    }

    const data: Partial<Sprint> = req.body;

    try {
      const sprint = await backend.updateSprint(sprintNumber, data);
      res.json(sprint);
    } catch (error) {
      if ((error as Error).message.includes('not found')) {
        res.status(404).json({ error: (error as Error).message });
        return;
      }
      throw error;
    }
  }));

  // =========================================================================
  // Event Endpoints
  // =========================================================================

  /**
   * GET /api/events
   * Get pending events (or all with ?includeProcessed=true)
   */
  router.get('/events', asyncHandler(async (req: Request, res: Response) => {
    const includeProcessed = req.query.includeProcessed === 'true';
    const events = await backend.getEvents(includeProcessed);
    res.json(events);
  }));

  /**
   * POST /api/events/mark-processed
   * Mark events as processed
   */
  router.post('/events/mark-processed', asyncHandler(async (req: Request, res: Response) => {
    const { eventIds } = req.body;

    if (!eventIds) {
      res.status(400).json({ error: 'eventIds is required (array or "all")' });
      return;
    }

    const count = await backend.markEventsProcessed(eventIds);
    res.json({ processed: count });
  }));

  // =========================================================================
  // Velocity/Metrics Endpoints
  // =========================================================================

  /**
   * GET /api/velocity
   * Get velocity data for all sprints
   */
  router.get('/velocity', asyncHandler(async (req: Request, res: Response) => {
    const velocity = await backend.getVelocityData();
    res.json(velocity);
  }));

  /**
   * GET /api/velocity/average
   * Get average velocity
   */
  router.get('/velocity/average', asyncHandler(async (req: Request, res: Response) => {
    const average = await backend.getAverageVelocity();
    res.json({ average });
  }));

  /**
   * POST /api/velocity
   * Record velocity for a sprint
   */
  router.post('/velocity', asyncHandler(async (req: Request, res: Response) => {
    const data = req.body;

    if (typeof data.sprintNumber !== 'number') {
      res.status(400).json({ error: 'sprintNumber is required' });
      return;
    }

    await backend.recordVelocity(data);
    res.status(201).json({ success: true });
  }));

  // =========================================================================
  // Process State Endpoints
  // =========================================================================

  /**
   * GET /api/process-state
   * Get current process state (sprint, phase, ceremonies)
   */
  router.get('/process-state', asyncHandler(async (req: Request, res: Response) => {
    const state = await backend.getProcessState();
    res.json(state);
  }));

  /**
   * PATCH /api/process-state
   * Update process state
   */
  router.patch('/process-state', asyncHandler(async (req: Request, res: Response) => {
    const updates = req.body;
    await backend.updateProcessState(updates);
    const state = await backend.getProcessState();
    res.json(state);
  }));

  /**
   * PATCH /api/ceremonies/:ceremony
   * Update a specific ceremony status
   */
  router.patch('/ceremonies/:ceremony', asyncHandler(async (req: Request, res: Response) => {
    const ceremony = req.params.ceremony as keyof typeof backend extends { updateCeremony: (c: infer C, s: unknown) => unknown } ? C : never;
    const validCeremonies = [
      'sprintPlanning', 'dailyStandup', 'sprintReview',
      'sprintRetrospective', 'backlogRefinement', 'estimation', 'release'
    ];

    if (!validCeremonies.includes(ceremony)) {
      res.status(400).json({ error: `Invalid ceremony: ${ceremony}` });
      return;
    }

    const status = req.body;
    await backend.updateCeremony(ceremony as Parameters<typeof backend.updateCeremony>[0], status);

    const state = await backend.getProcessState();
    res.json(state.ceremonies[ceremony as keyof typeof state.ceremonies]);
  }));

  // =========================================================================
  // Workflow Endpoints
  // =========================================================================

  /**
   * GET /api/workflow
   * Get the workflow configuration
   */
  router.get('/workflow', asyncHandler(async (req: Request, res: Response) => {
    const config = backend.getWorkflowConfig();
    res.json(config);
  }));

  /**
   * GET /api/workflow/transitions/:status
   * Get allowed transitions from a status
   */
  router.get('/workflow/transitions/:status', asyncHandler(async (req: Request, res: Response) => {
    const status = req.params.status;
    const transitions = backend.getAllowedTransitions(status);
    res.json({ status, allowedTransitions: transitions });
  }));

  /**
   * POST /api/workflow/validate-transition
   * Validate a status transition
   */
  router.post('/workflow/validate-transition', asyncHandler(async (req: Request, res: Response) => {
    const { fromStatus, toStatus } = req.body;

    if (!fromStatus || !toStatus) {
      res.status(400).json({ error: 'fromStatus and toStatus are required' });
      return;
    }

    const result = backend.validateTransition(fromStatus, toStatus);
    res.json(result);
  }));

  return router;
}
```

**Step 2: Commit**

```bash
git add packages/ui/
git commit -m "feat(ui): add REST API with all endpoints"
```

---

## Task 9: WebSocket + File Watcher

**Files:**
- Create: `packages/ui/src/server/watcher.ts`

**Step 1: Crear src/server/watcher.ts**

`packages/ui/src/server/watcher.ts`:

```typescript
import { Server as HttpServer } from 'http';
import { WebSocketServer, WebSocket } from 'ws';
import { watch, FSWatcher } from 'chokidar';
import * as path from 'path';
import type { Backend, ProjectEvent } from './backend.js';

/**
 * Message types for WebSocket communication
 */
export interface WsMessage {
  type: 'connected' | 'file_change' | 'sync_complete' | 'error' | 'ping' | 'pong';
  payload?: unknown;
}

export interface FileChangePayload {
  event: 'add' | 'change' | 'unlink';
  path: string;
  timestamp: string;
}

export interface SyncCompletePayload {
  issueCount: number;
  newEvents: ProjectEvent[];
}

/**
 * Debounce function to prevent rapid-fire events
 */
function debounce<T extends (...args: unknown[]) => void>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout> | null = null;

  return (...args: Parameters<T>) => {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
    timeoutId = setTimeout(() => {
      fn(...args);
      timeoutId = null;
    }, delay);
  };
}

/**
 * Create a WebSocket server and file watcher for real-time updates
 */
export function createWatcher(
  server: HttpServer,
  scrumClaudeDir: string,
  backend: Backend
): { cleanup: () => Promise<void> } {
  // Create WebSocket server
  const wss = new WebSocketServer({
    server,
    path: '/ws'
  });

  // Track connected clients
  const clients = new Set<WebSocket>();

  // Broadcast message to all connected clients
  function broadcast(message: WsMessage): void {
    const data = JSON.stringify(message);

    for (const client of clients) {
      if (client.readyState === WebSocket.OPEN) {
        client.send(data);
      }
    }
  }

  // Handle WebSocket connections
  wss.on('connection', (ws: WebSocket) => {
    clients.add(ws);
    console.log(`WebSocket client connected. Total clients: ${clients.size}`);

    // Send connected message
    ws.send(JSON.stringify({
      type: 'connected',
      payload: {
        scrumClaudeDir,
        timestamp: new Date().toISOString()
      }
    } as WsMessage));

    // Handle incoming messages
    ws.on('message', (data: Buffer) => {
      try {
        const message = JSON.parse(data.toString()) as WsMessage;

        if (message.type === 'ping') {
          ws.send(JSON.stringify({ type: 'pong' } as WsMessage));
        }
      } catch (error) {
        console.error('Failed to parse WebSocket message:', error);
      }
    });

    // Handle disconnection
    ws.on('close', () => {
      clients.delete(ws);
      console.log(`WebSocket client disconnected. Total clients: ${clients.size}`);
    });

    // Handle errors
    ws.on('error', (error: Error) => {
      console.error('WebSocket error:', error);
      clients.delete(ws);
    });
  });

  // Create file watcher for .scrum-claude directory
  const watchPaths = [
    path.join(scrumClaudeDir, 'issues', '*.yaml'),
    path.join(scrumClaudeDir, 'sprints', '*.yaml'),
    path.join(scrumClaudeDir, 'state.yaml'),
    path.join(scrumClaudeDir, 'config.yaml')
  ];

  const watcher: FSWatcher = watch(watchPaths, {
    persistent: true,
    ignoreInitial: true,
    awaitWriteFinish: {
      stabilityThreshold: 100,
      pollInterval: 50
    },
    // Ignore board.yaml as it's a cache file we write ourselves
    ignored: [
      path.join(scrumClaudeDir, 'board.yaml'),
      /\.tmp$/,
      /~$/
    ]
  });

  // Debounced sync function to batch rapid file changes
  const debouncedSync = debounce(async () => {
    try {
      console.log('Syncing board after file changes...');
      const result = await backend.syncBoard();

      broadcast({
        type: 'sync_complete',
        payload: {
          issueCount: result.issueCount,
          newEvents: result.newEvents
        } as SyncCompletePayload
      });

      console.log(`Sync complete: ${result.issueCount} issues, ${result.newEvents.length} new events`);
    } catch (error) {
      console.error('Sync failed:', error);
      broadcast({
        type: 'error',
        payload: {
          message: 'Failed to sync board',
          error: (error as Error).message
        }
      });
    }
  }, 300);

  // Handle file events
  function handleFileChange(event: 'add' | 'change' | 'unlink', filePath: string): void {
    const relativePath = path.relative(scrumClaudeDir, filePath);
    console.log(`File ${event}: ${relativePath}`);

    // Notify clients of file change immediately
    broadcast({
      type: 'file_change',
      payload: {
        event,
        path: relativePath,
        timestamp: new Date().toISOString()
      } as FileChangePayload
    });

    // Debounced sync to update board state
    debouncedSync();
  }

  watcher.on('add', (filePath: string) => handleFileChange('add', filePath));
  watcher.on('change', (filePath: string) => handleFileChange('change', filePath));
  watcher.on('unlink', (filePath: string) => handleFileChange('unlink', filePath));

  watcher.on('error', (error: Error) => {
    console.error('File watcher error:', error);
  });

  watcher.on('ready', () => {
    console.log(`File watcher ready. Watching: ${scrumClaudeDir}`);
  });

  // Cleanup function
  async function cleanup(): Promise<void> {
    console.log('Cleaning up watcher...');

    // Close all WebSocket connections
    for (const client of clients) {
      client.close(1000, 'Server shutting down');
    }
    clients.clear();

    // Close WebSocket server
    await new Promise<void>((resolve, reject) => {
      wss.close((err) => {
        if (err) reject(err);
        else resolve();
      });
    });

    // Close file watcher
    await watcher.close();

    console.log('Watcher cleanup complete.');
  }

  return { cleanup };
}
```

**Step 2: Commit**

```bash
git add packages/ui/
git commit -m "feat(ui): add WebSocket server and file watcher for real-time updates"
```

---

## Task 10: Composables - useApi

**Files:**
- Create: `packages/ui/src/client/composables/useApi.ts`

**Description:** Cliente HTTP tipado con fetch, base URL configurable, manejo de errores

**Step 1: Crear useApi.ts**

`packages/ui/src/client/composables/useApi.ts`:

```typescript
import { ref, readonly } from 'vue'

/**
 * API Error class with typed error responses
 */
export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public statusText: string,
    public data?: unknown
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

/**
 * API request options
 */
export interface ApiRequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown
  params?: Record<string, string | number | boolean | undefined>
}

/**
 * API response wrapper
 */
export interface ApiResponse<T> {
  data: T
  status: number
  headers: Headers
}

/**
 * Configuration for the API client
 */
export interface ApiConfig {
  baseUrl: string
  defaultHeaders?: Record<string, string>
  timeout?: number
  onError?: (error: ApiError) => void
  onRequest?: (url: string, options: RequestInit) => void
  onResponse?: <T>(response: ApiResponse<T>) => void
}

// Default configuration
const defaultConfig: ApiConfig = {
  baseUrl: '/api',
  timeout: 30000,
  defaultHeaders: {
    'Content-Type': 'application/json',
  },
}

// Global config that can be updated
let globalConfig: ApiConfig = { ...defaultConfig }

/**
 * Set global API configuration
 */
export function setApiConfig(config: Partial<ApiConfig>): void {
  globalConfig = { ...globalConfig, ...config }
}

/**
 * Get current API configuration
 */
export function getApiConfig(): Readonly<ApiConfig> {
  return globalConfig
}

/**
 * Build URL with query parameters
 */
function buildUrl(
  baseUrl: string,
  path: string,
  params?: Record<string, string | number | boolean | undefined>
): string {
  // Ensure path starts with /
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  
  // Combine base URL and path
  const url = new URL(normalizedPath, baseUrl.startsWith('http') 
    ? baseUrl 
    : `${window.location.origin}${baseUrl}`)

  // Add query parameters
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        url.searchParams.append(key, String(value))
      }
    })
  }

  return url.toString()
}

/**
 * Execute a fetch request with timeout support
 */
async function fetchWithTimeout(
  url: string,
  options: RequestInit,
  timeout: number
): Promise<Response> {
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), timeout)

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    })
    return response
  } finally {
    clearTimeout(timeoutId)
  }
}

/**
 * Parse response body based on content type
 */
async function parseResponseBody<T>(response: Response): Promise<T> {
  const contentType = response.headers.get('content-type')

  if (contentType?.includes('application/json')) {
    return response.json() as Promise<T>
  }

  if (contentType?.includes('text/')) {
    return response.text() as unknown as T
  }

  // For other content types, try to return as blob
  return response.blob() as unknown as T
}

/**
 * Core request function
 */
async function request<T>(
  method: string,
  path: string,
  options: ApiRequestOptions = {}
): Promise<ApiResponse<T>> {
  const config = globalConfig
  const { body, params, headers: customHeaders, ...fetchOptions } = options

  // Build full URL
  const url = buildUrl(config.baseUrl, path, params)

  // Merge headers
  const headers: Record<string, string> = {
    ...config.defaultHeaders,
    ...(customHeaders as Record<string, string>),
  }

  // Prepare request options
  const requestOptions: RequestInit = {
    method,
    headers,
    ...fetchOptions,
  }

  // Add body if present (and not GET/HEAD)
  if (body && !['GET', 'HEAD'].includes(method)) {
    requestOptions.body = JSON.stringify(body)
  }

  // Call onRequest hook
  config.onRequest?.(url, requestOptions)

  try {
    // Execute request with timeout
    const response = await fetchWithTimeout(
      url,
      requestOptions,
      config.timeout ?? 30000
    )

    // Parse response body
    const data = await parseResponseBody<T>(response)

    // Create API response
    const apiResponse: ApiResponse<T> = {
      data,
      status: response.status,
      headers: response.headers,
    }

    // Handle non-2xx responses
    if (!response.ok) {
      const error = new ApiError(
        `Request failed with status ${response.status}`,
        response.status,
        response.statusText,
        data
      )
      config.onError?.(error)
      throw error
    }

    // Call onResponse hook
    config.onResponse?.(apiResponse)

    return apiResponse
  } catch (error) {
    // Handle abort errors (timeout)
    if (error instanceof Error && error.name === 'AbortError') {
      const apiError = new ApiError(
        'Request timeout',
        408,
        'Request Timeout'
      )
      config.onError?.(apiError)
      throw apiError
    }

    // Re-throw ApiError as is
    if (error instanceof ApiError) {
      throw error
    }

    // Wrap other errors
    const apiError = new ApiError(
      error instanceof Error ? error.message : 'Unknown error',
      0,
      'Network Error'
    )
    config.onError?.(apiError)
    throw apiError
  }
}

/**
 * Composable for API interactions with reactive state
 */
export function useApi() {
  const isLoading = ref(false)
  const error = ref<ApiError | null>(null)

  /**
   * Wrapper for requests that updates loading and error state
   */
  async function execute<T>(
    requestFn: () => Promise<ApiResponse<T>>
  ): Promise<ApiResponse<T>> {
    isLoading.value = true
    error.value = null

    try {
      const response = await requestFn()
      return response
    } catch (err) {
      error.value = err instanceof ApiError ? err : new ApiError(
        err instanceof Error ? err.message : 'Unknown error',
        0,
        'Unknown'
      )
      throw error.value
    } finally {
      isLoading.value = false
    }
  }

  /**
   * HTTP GET request
   */
  async function get<T>(
    path: string,
    options?: ApiRequestOptions
  ): Promise<ApiResponse<T>> {
    return execute(() => request<T>('GET', path, options))
  }

  /**
   * HTTP POST request
   */
  async function post<T>(
    path: string,
    body?: unknown,
    options?: ApiRequestOptions
  ): Promise<ApiResponse<T>> {
    return execute(() => request<T>('POST', path, { ...options, body }))
  }

  /**
   * HTTP PUT request
   */
  async function put<T>(
    path: string,
    body?: unknown,
    options?: ApiRequestOptions
  ): Promise<ApiResponse<T>> {
    return execute(() => request<T>('PUT', path, { ...options, body }))
  }

  /**
   * HTTP PATCH request
   */
  async function patch<T>(
    path: string,
    body?: unknown,
    options?: ApiRequestOptions
  ): Promise<ApiResponse<T>> {
    return execute(() => request<T>('PATCH', path, { ...options, body }))
  }

  /**
   * HTTP DELETE request
   */
  async function del<T>(
    path: string,
    options?: ApiRequestOptions
  ): Promise<ApiResponse<T>> {
    return execute(() => request<T>('DELETE', path, options))
  }

  return {
    // State
    isLoading: readonly(isLoading),
    error: readonly(error),
    
    // Methods
    get,
    post,
    put,
    patch,
    delete: del,
    
    // Utilities
    clearError: () => { error.value = null },
  }
}

/**
 * Create a typed API client for a specific resource
 */
export function createApiClient<T>(basePath: string) {
  const api = useApi()

  return {
    ...api,
    
    /**
     * Get all resources
     */
    getAll: (params?: Record<string, string | number | boolean | undefined>) =>
      api.get<T[]>(basePath, { params }),

    /**
     * Get a single resource by ID
     */
    getById: (id: string | number) =>
      api.get<T>(`${basePath}/${id}`),

    /**
     * Create a new resource
     */
    create: (data: Partial<T>) =>
      api.post<T>(basePath, data),

    /**
     * Update a resource
     */
    update: (id: string | number, data: Partial<T>) =>
      api.put<T>(`${basePath}/${id}`, data),

    /**
     * Partially update a resource
     */
    partialUpdate: (id: string | number, data: Partial<T>) =>
      api.patch<T>(`${basePath}/${id}`, data),

    /**
     * Delete a resource
     */
    remove: (id: string | number) =>
      api.delete<void>(`${basePath}/${id}`),
  }
}

// Default export for convenience
export default useApi
```

**Step 2: Commit**

```bash
git add packages/ui/src/client/composables/useApi.ts
git commit -m "feat(ui): add useApi composable with typed HTTP client"
```

---

## Task 11: Composables - useWebSocket

**Files:**
- Create: `packages/ui/src/client/composables/useWebSocket.ts`

**Description:** Conexion WS reactiva, reconexion automatica, eventos como refs

**Step 1: Crear useWebSocket.ts**

`packages/ui/src/client/composables/useWebSocket.ts`:

```typescript
import { ref, readonly, computed, onUnmounted, watch } from 'vue'
import type { Ref, ComputedRef } from 'vue'

/**
 * WebSocket connection states
 */
export type WebSocketStatus = 'connecting' | 'connected' | 'disconnected' | 'error'

/**
 * WebSocket message with typed payload
 */
export interface WebSocketMessage<T = unknown> {
  type: string
  payload: T
  timestamp?: string
}

/**
 * Configuration options for useWebSocket
 */
export interface UseWebSocketOptions {
  /** Automatically connect on creation */
  immediate?: boolean
  /** Auto-reconnect on disconnect */
  autoReconnect?: boolean
  /** Reconnect interval in milliseconds */
  reconnectInterval?: number
  /** Maximum reconnect attempts (0 = unlimited) */
  maxReconnectAttempts?: number
  /** Heartbeat interval in milliseconds (0 = disabled) */
  heartbeatInterval?: number
  /** Heartbeat message to send */
  heartbeatMessage?: string
  /** Protocols for WebSocket */
  protocols?: string | string[]
  /** Handler for connection open */
  onConnected?: (ws: WebSocket) => void
  /** Handler for connection close */
  onDisconnected?: (ws: WebSocket, event: CloseEvent) => void
  /** Handler for errors */
  onError?: (ws: WebSocket, event: Event) => void
  /** Handler for messages */
  onMessage?: (ws: WebSocket, event: MessageEvent) => void
}

/**
 * Return type for useWebSocket
 */
export interface UseWebSocketReturn<T = unknown> {
  /** Current WebSocket instance */
  ws: Ref<WebSocket | null>
  /** Current connection status */
  status: Ref<WebSocketStatus>
  /** Whether connected */
  isConnected: ComputedRef<boolean>
  /** Last received data (parsed JSON) */
  data: Ref<T | null>
  /** Last received raw message */
  lastMessage: Ref<MessageEvent | null>
  /** Last error */
  error: Ref<Event | null>
  /** Reconnect attempt count */
  reconnectCount: Ref<number>
  /** Open the connection */
  open: () => void
  /** Close the connection */
  close: (code?: number, reason?: string) => void
  /** Send data (auto-stringifies objects) */
  send: (data: string | object) => boolean
  /** Send a typed message */
  sendMessage: <P = unknown>(type: string, payload: P) => boolean
}

/**
 * Build WebSocket URL from current location
 */
function buildWsUrl(path: string): string {
  // If already a full URL, return as-is
  if (path.startsWith('ws://') || path.startsWith('wss://')) {
    return path
  }

  // Build URL from current location
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
  const host = window.location.host
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  
  return `${protocol}//${host}${normalizedPath}`
}

/**
 * Composable for WebSocket connections with auto-reconnect
 */
export function useWebSocket<T = unknown>(
  url: string,
  options: UseWebSocketOptions = {}
): UseWebSocketReturn<T> {
  const {
    immediate = true,
    autoReconnect = true,
    reconnectInterval = 3000,
    maxReconnectAttempts = 0,
    heartbeatInterval = 30000,
    heartbeatMessage = JSON.stringify({ type: 'ping' }),
    protocols,
    onConnected,
    onDisconnected,
    onError,
    onMessage,
  } = options

  // Reactive state
  const ws = ref<WebSocket | null>(null)
  const status = ref<WebSocketStatus>('disconnected')
  const data = ref<T | null>(null) as Ref<T | null>
  const lastMessage = ref<MessageEvent | null>(null)
  const error = ref<Event | null>(null)
  const reconnectCount = ref(0)

  // Computed
  const isConnected = computed(() => status.value === 'connected')

  // Internal state
  let reconnectTimer: ReturnType<typeof setTimeout> | null = null
  let heartbeatTimer: ReturnType<typeof setInterval> | null = null
  let manualClose = false
  let retryCount = 0

  /**
   * Clear all timers
   */
  function clearTimers(): void {
    if (reconnectTimer) {
      clearTimeout(reconnectTimer)
      reconnectTimer = null
    }
    if (heartbeatTimer) {
      clearInterval(heartbeatTimer)
      heartbeatTimer = null
    }
  }

  /**
   * Start heartbeat
   */
  function startHeartbeat(): void {
    if (heartbeatInterval <= 0) return

    heartbeatTimer = setInterval(() => {
      if (ws.value?.readyState === WebSocket.OPEN) {
        ws.value.send(heartbeatMessage)
      }
    }, heartbeatInterval)
  }

  /**
   * Schedule reconnect
   */
  function scheduleReconnect(): void {
    if (!autoReconnect || manualClose) return
    if (maxReconnectAttempts > 0 && retryCount >= maxReconnectAttempts) {
      console.warn(`WebSocket max reconnect attempts (${maxReconnectAttempts}) reached`)
      return
    }

    reconnectTimer = setTimeout(() => {
      retryCount++
      reconnectCount.value = retryCount
      console.log(`WebSocket reconnecting... (attempt ${retryCount})`)
      open()
    }, reconnectInterval)
  }

  /**
   * Open WebSocket connection
   */
  function open(): void {
    // Close existing connection
    if (ws.value) {
      ws.value.close()
    }

    clearTimers()
    manualClose = false
    status.value = 'connecting'
    error.value = null

    const fullUrl = buildWsUrl(url)

    try {
      ws.value = protocols
        ? new WebSocket(fullUrl, protocols)
        : new WebSocket(fullUrl)
    } catch (err) {
      status.value = 'error'
      error.value = err as Event
      scheduleReconnect()
      return
    }

    ws.value.onopen = () => {
      status.value = 'connected'
      retryCount = 0
      reconnectCount.value = 0
      startHeartbeat()
      onConnected?.(ws.value!)
    }

    ws.value.onclose = (event) => {
      status.value = 'disconnected'
      clearTimers()
      onDisconnected?.(ws.value!, event)

      if (!manualClose) {
        scheduleReconnect()
      }
    }

    ws.value.onerror = (event) => {
      status.value = 'error'
      error.value = event
      onError?.(ws.value!, event)
    }

    ws.value.onmessage = (event) => {
      lastMessage.value = event

      // Try to parse JSON
      try {
        data.value = JSON.parse(event.data) as T
      } catch {
        // If not JSON, store raw data
        data.value = event.data as T
      }

      onMessage?.(ws.value!, event)
    }
  }

  /**
   * Close WebSocket connection
   */
  function close(code = 1000, reason = 'Manual close'): void {
    manualClose = true
    clearTimers()

    if (ws.value) {
      ws.value.close(code, reason)
      ws.value = null
    }

    status.value = 'disconnected'
  }

  /**
   * Send data through WebSocket
   */
  function send(data: string | object): boolean {
    if (!ws.value || ws.value.readyState !== WebSocket.OPEN) {
      console.warn('WebSocket is not connected')
      return false
    }

    const message = typeof data === 'string' ? data : JSON.stringify(data)
    ws.value.send(message)
    return true
  }

  /**
   * Send a typed message
   */
  function sendMessage<P = unknown>(type: string, payload: P): boolean {
    const message: WebSocketMessage<P> = {
      type,
      payload,
      timestamp: new Date().toISOString(),
    }
    return send(message)
  }

  // Connect immediately if requested
  if (immediate) {
    open()
  }

  // Cleanup on unmount
  onUnmounted(() => {
    close()
  })

  return {
    ws: ws as Ref<WebSocket | null>,
    status: readonly(status) as Ref<WebSocketStatus>,
    isConnected,
    data: data as Ref<T | null>,
    lastMessage: readonly(lastMessage) as Ref<MessageEvent | null>,
    error: readonly(error) as Ref<Event | null>,
    reconnectCount: readonly(reconnectCount) as Ref<number>,
    open,
    close,
    send,
    sendMessage,
  }
}

/**
 * Pre-configured WebSocket for Scrum Claude events
 */
export interface ScrumClaudeEvent {
  type: 'file_change' | 'sync_complete' | 'connection_established' | 'error'
  payload: unknown
}

export interface FileChangePayload {
  event: 'add' | 'change' | 'unlink'
  path: string
  timestamp: string
}

export interface SyncCompletePayload {
  issueCount: number
  newEvents: string[]
}

export interface ConnectionPayload {
  message: string
  timestamp: string
}

export interface ErrorPayload {
  message: string
  error: string
}

/**
 * Composable for Scrum Claude WebSocket connection
 */
export function useScrumClaudeSocket(options: Omit<UseWebSocketOptions, 'onMessage'> = {}) {
  // Event-specific refs
  const fileChanges = ref<FileChangePayload[]>([])
  const lastSync = ref<SyncCompletePayload | null>(null)
  const connectionInfo = ref<ConnectionPayload | null>(null)
  const lastError = ref<ErrorPayload | null>(null)

  const wsReturn = useWebSocket<ScrumClaudeEvent>('/ws', {
    ...options,
    onMessage: (_ws, event) => {
      try {
        const message = JSON.parse(event.data) as ScrumClaudeEvent

        switch (message.type) {
          case 'file_change':
            fileChanges.value = [
              message.payload as FileChangePayload,
              ...fileChanges.value.slice(0, 99), // Keep last 100
            ]
            break

          case 'sync_complete':
            lastSync.value = message.payload as SyncCompletePayload
            break

          case 'connection_established':
            connectionInfo.value = message.payload as ConnectionPayload
            break

          case 'error':
            lastError.value = message.payload as ErrorPayload
            break
        }
      } catch (err) {
        console.error('Failed to parse WebSocket message:', err)
      }
    },
  })

  /**
   * Clear file change history
   */
  function clearFileChanges(): void {
    fileChanges.value = []
  }

  /**
   * Clear error
   */
  function clearError(): void {
    lastError.value = null
  }

  return {
    ...wsReturn,
    
    // Scrum Claude specific state
    fileChanges: readonly(fileChanges),
    lastSync: readonly(lastSync),
    connectionInfo: readonly(connectionInfo),
    lastError: readonly(lastError),
    
    // Utilities
    clearFileChanges,
    clearError,
  }
}

// Default export
export default useWebSocket
```

**Step 2: Commit**

```bash
git add packages/ui/src/client/composables/useWebSocket.ts
git commit -m "feat(ui): add useWebSocket composable with auto-reconnect and typed events"
```

---

## Task 12: Configurar Vue Query + useBoard

**Files:**
- Modify: `packages/ui/src/client/main.ts` (add VueQuery)
- Create: `packages/ui/src/client/composables/useBoard.ts`
- Create: `packages/ui/src/client/composables/useSprints.ts`
- Create: `packages/ui/src/client/composables/useIssues.ts`

**Description:** Configure TanStack Query for data fetching and create domain-specific composables

**Step 1: Update main.ts to add Vue Query**

`packages/ui/src/client/main.ts`:

```typescript
import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import { VueQueryPlugin, QueryClient } from '@tanstack/vue-query'
import App from './App.vue'
import './styles/globals.css'

// Import views
import KanbanView from './views/KanbanView.vue'
import BacklogView from './views/BacklogView.vue'
import SprintView from './views/SprintView.vue'
import SettingsView from './views/SettingsView.vue'

// Create router
const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      redirect: '/kanban',
    },
    {
      path: '/kanban',
      name: 'kanban',
      component: KanbanView,
      meta: { title: 'Kanban Board' },
    },
    {
      path: '/backlog',
      name: 'backlog',
      component: BacklogView,
      meta: { title: 'Backlog' },
    },
    {
      path: '/sprint',
      name: 'sprint',
      component: SprintView,
      meta: { title: 'Sprint' },
    },
    {
      path: '/settings',
      name: 'settings',
      component: SettingsView,
      meta: { title: 'Settings' },
    },
  ],
})

// Update document title on route change
router.beforeEach((to, _from, next) => {
  document.title = to.meta.title
    ? `${to.meta.title} - Scrum Claude`
    : 'Scrum Claude'
  next()
})

// Create Query Client with default options
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Stale time: 30 seconds
      staleTime: 30 * 1000,
      // Cache time: 5 minutes
      gcTime: 5 * 60 * 1000,
      // Retry failed requests 2 times
      retry: 2,
      // Retry delay with exponential backoff
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 10000),
      // Refetch on window focus
      refetchOnWindowFocus: true,
      // Don't refetch on mount if data is fresh
      refetchOnMount: true,
    },
    mutations: {
      // Retry mutations once
      retry: 1,
    },
  },
})

// Create and mount app
const app = createApp(App)

// Use plugins
app.use(router)
app.use(VueQueryPlugin, { queryClient })

// Mount app
app.mount('#app')

// Export for use in composables
export { queryClient }
```

**Step 2: Create useBoard composable**

`packages/ui/src/client/composables/useBoard.ts`:

```typescript
import { computed } from 'vue'
import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query'
import { useApi, type ApiResponse } from './useApi'

/**
 * Board configuration and metadata
 */
export interface BoardConfig {
  name: string
  description?: string
  columns: BoardColumn[]
  labels: LabelDefinition[]
  priorities: PriorityDefinition[]
}

export interface BoardColumn {
  id: string
  name: string
  color: string
  limit?: number
  isStart?: boolean
  isDone?: boolean
}

export interface LabelDefinition {
  name: string
  color: string
  description?: string
}

export interface PriorityDefinition {
  name: string
  value: number
  color: string
  icon?: string
}

/**
 * Board statistics
 */
export interface BoardStats {
  totalIssues: number
  openIssues: number
  closedIssues: number
  inProgressIssues: number
  issuesByStatus: Record<string, number>
  issuesByPriority: Record<string, number>
  issuesByLabel: Record<string, number>
  averageCompletionTime?: number
  velocity?: number
}

/**
 * Full board data including issues
 */
export interface BoardData {
  config: BoardConfig
  stats: BoardStats
  lastUpdated: string
}

// Query keys
export const boardKeys = {
  all: ['board'] as const,
  config: () => [...boardKeys.all, 'config'] as const,
  stats: () => [...boardKeys.all, 'stats'] as const,
  data: () => [...boardKeys.all, 'data'] as const,
}

/**
 * Composable for board configuration and statistics
 */
export function useBoard() {
  const api = useApi()
  const queryClient = useQueryClient()

  /**
   * Fetch board configuration
   */
  const configQuery = useQuery({
    queryKey: boardKeys.config(),
    queryFn: async (): Promise<BoardConfig> => {
      const response = await api.get<BoardConfig>('/board/config')
      return response.data
    },
  })

  /**
   * Fetch board statistics
   */
  const statsQuery = useQuery({
    queryKey: boardKeys.stats(),
    queryFn: async (): Promise<BoardStats> => {
      const response = await api.get<BoardStats>('/board/stats')
      return response.data
    },
    // Stats update less frequently
    staleTime: 60 * 1000,
  })

  /**
   * Fetch full board data
   */
  const boardQuery = useQuery({
    queryKey: boardKeys.data(),
    queryFn: async (): Promise<BoardData> => {
      const response = await api.get<BoardData>('/board')
      return response.data
    },
  })

  /**
   * Update board configuration
   */
  const updateConfigMutation = useMutation({
    mutationFn: async (config: Partial<BoardConfig>): Promise<BoardConfig> => {
      const response = await api.patch<BoardConfig>('/board/config', config)
      return response.data
    },
    onSuccess: (data) => {
      // Update cache
      queryClient.setQueryData(boardKeys.config(), data)
      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey: boardKeys.data() })
    },
  })

  /**
   * Add a new column to the board
   */
  const addColumnMutation = useMutation({
    mutationFn: async (column: Omit<BoardColumn, 'id'>): Promise<BoardColumn> => {
      const response = await api.post<BoardColumn>('/board/columns', column)
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: boardKeys.config() })
    },
  })

  /**
   * Update a column
   */
  const updateColumnMutation = useMutation({
    mutationFn: async ({ 
      id, 
      updates 
    }: { 
      id: string
      updates: Partial<BoardColumn> 
    }): Promise<BoardColumn> => {
      const response = await api.patch<BoardColumn>(`/board/columns/${id}`, updates)
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: boardKeys.config() })
    },
  })

  /**
   * Delete a column
   */
  const deleteColumnMutation = useMutation({
    mutationFn: async (id: string): Promise<void> => {
      await api.delete(`/board/columns/${id}`)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: boardKeys.config() })
    },
  })

  /**
   * Reorder columns
   */
  const reorderColumnsMutation = useMutation({
    mutationFn: async (columnIds: string[]): Promise<BoardColumn[]> => {
      const response = await api.post<BoardColumn[]>('/board/columns/reorder', {
        order: columnIds,
      })
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: boardKeys.config() })
    },
  })

  /**
   * Sync board with file system
   */
  const syncMutation = useMutation({
    mutationFn: async (): Promise<{ issueCount: number; newEvents: string[] }> => {
      const response = await api.post<{ issueCount: number; newEvents: string[] }>(
        '/board/sync'
      )
      return response.data
    },
    onSuccess: () => {
      // Invalidate all board-related queries
      queryClient.invalidateQueries({ queryKey: boardKeys.all })
    },
  })

  // Computed properties
  const columns = computed(() => configQuery.data.value?.columns ?? [])
  const labels = computed(() => configQuery.data.value?.labels ?? [])
  const priorities = computed(() => configQuery.data.value?.priorities ?? [])
  
  const isLoading = computed(
    () => configQuery.isLoading.value || statsQuery.isLoading.value
  )
  
  const error = computed(
    () => configQuery.error.value || statsQuery.error.value
  )

  return {
    // Queries
    config: configQuery.data,
    stats: statsQuery.data,
    board: boardQuery.data,
    
    // Computed
    columns,
    labels,
    priorities,
    
    // Loading states
    isLoading,
    isConfigLoading: configQuery.isLoading,
    isStatsLoading: statsQuery.isLoading,
    isBoardLoading: boardQuery.isLoading,
    
    // Error states
    error,
    configError: configQuery.error,
    statsError: statsQuery.error,
    
    // Mutations
    updateConfig: updateConfigMutation.mutate,
    updateConfigAsync: updateConfigMutation.mutateAsync,
    isUpdatingConfig: updateConfigMutation.isPending,
    
    addColumn: addColumnMutation.mutate,
    addColumnAsync: addColumnMutation.mutateAsync,
    isAddingColumn: addColumnMutation.isPending,
    
    updateColumn: updateColumnMutation.mutate,
    updateColumnAsync: updateColumnMutation.mutateAsync,
    isUpdatingColumn: updateColumnMutation.isPending,
    
    deleteColumn: deleteColumnMutation.mutate,
    deleteColumnAsync: deleteColumnMutation.mutateAsync,
    isDeletingColumn: deleteColumnMutation.isPending,
    
    reorderColumns: reorderColumnsMutation.mutate,
    reorderColumnsAsync: reorderColumnsMutation.mutateAsync,
    isReorderingColumns: reorderColumnsMutation.isPending,
    
    sync: syncMutation.mutate,
    syncAsync: syncMutation.mutateAsync,
    isSyncing: syncMutation.isPending,
    
    // Utilities
    refetch: () => {
      configQuery.refetch()
      statsQuery.refetch()
    },
    invalidate: () => {
      queryClient.invalidateQueries({ queryKey: boardKeys.all })
    },
  }
}

export default useBoard
```

**Step 3: Create useSprints composable**

`packages/ui/src/client/composables/useSprints.ts`:

```typescript
import { computed, ref } from 'vue'
import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query'
import { useApi } from './useApi'

/**
 * Sprint status
 */
export type SprintStatus = 'planned' | 'active' | 'completed' | 'cancelled'

/**
 * Sprint data
 */
export interface Sprint {
  id: string
  name: string
  goal?: string
  status: SprintStatus
  startDate?: string
  endDate?: string
  issues: string[]
  completedIssues: string[]
  velocity?: number
  createdAt: string
  updatedAt: string
}

/**
 * Sprint creation data
 */
export interface CreateSprintInput {
  name: string
  goal?: string
  startDate?: string
  endDate?: string
  issues?: string[]
}

/**
 * Sprint update data
 */
export interface UpdateSprintInput {
  name?: string
  goal?: string
  startDate?: string
  endDate?: string
}

/**
 * Sprint statistics
 */
export interface SprintStats {
  totalPoints: number
  completedPoints: number
  remainingPoints: number
  totalIssues: number
  completedIssues: number
  remainingIssues: number
  daysRemaining: number
  burndownData: { date: string; remaining: number }[]
}

// Query keys
export const sprintKeys = {
  all: ['sprints'] as const,
  lists: () => [...sprintKeys.all, 'list'] as const,
  list: (filters: Record<string, unknown>) => [...sprintKeys.lists(), filters] as const,
  details: () => [...sprintKeys.all, 'detail'] as const,
  detail: (id: string) => [...sprintKeys.details(), id] as const,
  stats: (id: string) => [...sprintKeys.all, 'stats', id] as const,
  active: () => [...sprintKeys.all, 'active'] as const,
}

/**
 * Composable for sprint management
 */
export function useSprints(filters?: { status?: SprintStatus }) {
  const api = useApi()
  const queryClient = useQueryClient()

  /**
   * Fetch all sprints
   */
  const sprintsQuery = useQuery({
    queryKey: sprintKeys.list(filters ?? {}),
    queryFn: async (): Promise<Sprint[]> => {
      const params: Record<string, string> = {}
      if (filters?.status) {
        params.status = filters.status
      }
      const response = await api.get<Sprint[]>('/sprints', { params })
      return response.data
    },
  })

  /**
   * Fetch active sprint
   */
  const activeSprintQuery = useQuery({
    queryKey: sprintKeys.active(),
    queryFn: async (): Promise<Sprint | null> => {
      try {
        const response = await api.get<Sprint>('/sprints/active')
        return response.data
      } catch (err) {
        // No active sprint is not an error
        return null
      }
    },
  })

  /**
   * Create a new sprint
   */
  const createMutation = useMutation({
    mutationFn: async (input: CreateSprintInput): Promise<Sprint> => {
      const response = await api.post<Sprint>('/sprints', input)
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: sprintKeys.lists() })
    },
  })

  /**
   * Update a sprint
   */
  const updateMutation = useMutation({
    mutationFn: async ({ 
      id, 
      updates 
    }: { 
      id: string
      updates: UpdateSprintInput 
    }): Promise<Sprint> => {
      const response = await api.patch<Sprint>(`/sprints/${id}`, updates)
      return response.data
    },
    onSuccess: (data) => {
      queryClient.setQueryData(sprintKeys.detail(data.id), data)
      queryClient.invalidateQueries({ queryKey: sprintKeys.lists() })
      if (data.status === 'active') {
        queryClient.setQueryData(sprintKeys.active(), data)
      }
    },
  })

  /**
   * Start a sprint
   */
  const startMutation = useMutation({
    mutationFn: async (id: string): Promise<Sprint> => {
      const response = await api.post<Sprint>(`/sprints/${id}/start`)
      return response.data
    },
    onSuccess: (data) => {
      queryClient.setQueryData(sprintKeys.detail(data.id), data)
      queryClient.setQueryData(sprintKeys.active(), data)
      queryClient.invalidateQueries({ queryKey: sprintKeys.lists() })
    },
  })

  /**
   * Complete a sprint
   */
  const completeMutation = useMutation({
    mutationFn: async ({ 
      id, 
      moveUnfinishedTo 
    }: { 
      id: string
      moveUnfinishedTo?: string 
    }): Promise<Sprint> => {
      const response = await api.post<Sprint>(`/sprints/${id}/complete`, {
        moveUnfinishedTo,
      })
      return response.data
    },
    onSuccess: (data) => {
      queryClient.setQueryData(sprintKeys.detail(data.id), data)
      queryClient.setQueryData(sprintKeys.active(), null)
      queryClient.invalidateQueries({ queryKey: sprintKeys.lists() })
    },
  })

  /**
   * Cancel a sprint
   */
  const cancelMutation = useMutation({
    mutationFn: async (id: string): Promise<Sprint> => {
      const response = await api.post<Sprint>(`/sprints/${id}/cancel`)
      return response.data
    },
    onSuccess: (data) => {
      queryClient.setQueryData(sprintKeys.detail(data.id), data)
      if (activeSprintQuery.data.value?.id === data.id) {
        queryClient.setQueryData(sprintKeys.active(), null)
      }
      queryClient.invalidateQueries({ queryKey: sprintKeys.lists() })
    },
  })

  /**
   * Delete a sprint
   */
  const deleteMutation = useMutation({
    mutationFn: async (id: string): Promise<void> => {
      await api.delete(`/sprints/${id}`)
    },
    onSuccess: (_, id) => {
      queryClient.removeQueries({ queryKey: sprintKeys.detail(id) })
      queryClient.invalidateQueries({ queryKey: sprintKeys.lists() })
      if (activeSprintQuery.data.value?.id === id) {
        queryClient.setQueryData(sprintKeys.active(), null)
      }
    },
  })

  /**
   * Add issues to a sprint
   */
  const addIssuesMutation = useMutation({
    mutationFn: async ({ 
      sprintId, 
      issueIds 
    }: { 
      sprintId: string
      issueIds: string[] 
    }): Promise<Sprint> => {
      const response = await api.post<Sprint>(`/sprints/${sprintId}/issues`, {
        issueIds,
      })
      return response.data
    },
    onSuccess: (data) => {
      queryClient.setQueryData(sprintKeys.detail(data.id), data)
      queryClient.invalidateQueries({ queryKey: sprintKeys.lists() })
    },
  })

  /**
   * Remove issues from a sprint
   */
  const removeIssuesMutation = useMutation({
    mutationFn: async ({ 
      sprintId, 
      issueIds 
    }: { 
      sprintId: string
      issueIds: string[] 
    }): Promise<Sprint> => {
      const response = await api.delete<Sprint>(`/sprints/${sprintId}/issues`, {
        body: { issueIds },
      })
      return response.data
    },
    onSuccess: (data) => {
      queryClient.setQueryData(sprintKeys.detail(data.id), data)
      queryClient.invalidateQueries({ queryKey: sprintKeys.lists() })
    },
  })

  // Computed
  const sprints = computed(() => sprintsQuery.data.value ?? [])
  const activeSprint = computed(() => activeSprintQuery.data.value)
  const plannedSprints = computed(() => 
    sprints.value.filter(s => s.status === 'planned')
  )
  const completedSprints = computed(() => 
    sprints.value.filter(s => s.status === 'completed')
  )

  return {
    // Data
    sprints,
    activeSprint,
    plannedSprints,
    completedSprints,
    
    // Loading states
    isLoading: sprintsQuery.isLoading,
    isLoadingActive: activeSprintQuery.isLoading,
    
    // Errors
    error: sprintsQuery.error,
    
    // Create
    create: createMutation.mutate,
    createAsync: createMutation.mutateAsync,
    isCreating: createMutation.isPending,
    
    // Update
    update: updateMutation.mutate,
    updateAsync: updateMutation.mutateAsync,
    isUpdating: updateMutation.isPending,
    
    // Start
    start: startMutation.mutate,
    startAsync: startMutation.mutateAsync,
    isStarting: startMutation.isPending,
    
    // Complete
    complete: completeMutation.mutate,
    completeAsync: completeMutation.mutateAsync,
    isCompleting: completeMutation.isPending,
    
    // Cancel
    cancel: cancelMutation.mutate,
    cancelAsync: cancelMutation.mutateAsync,
    isCancelling: cancelMutation.isPending,
    
    // Delete
    delete: deleteMutation.mutate,
    deleteAsync: deleteMutation.mutateAsync,
    isDeleting: deleteMutation.isPending,
    
    // Issue management
    addIssues: addIssuesMutation.mutate,
    addIssuesAsync: addIssuesMutation.mutateAsync,
    isAddingIssues: addIssuesMutation.isPending,
    
    removeIssues: removeIssuesMutation.mutate,
    removeIssuesAsync: removeIssuesMutation.mutateAsync,
    isRemovingIssues: removeIssuesMutation.isPending,
    
    // Utilities
    refetch: () => {
      sprintsQuery.refetch()
      activeSprintQuery.refetch()
    },
  }
}

/**
 * Composable for a single sprint
 */
export function useSprint(sprintId: string) {
  const api = useApi()
  const queryClient = useQueryClient()

  /**
   * Fetch sprint details
   */
  const sprintQuery = useQuery({
    queryKey: sprintKeys.detail(sprintId),
    queryFn: async (): Promise<Sprint> => {
      const response = await api.get<Sprint>(`/sprints/${sprintId}`)
      return response.data
    },
    enabled: !!sprintId,
  })

  /**
   * Fetch sprint statistics
   */
  const statsQuery = useQuery({
    queryKey: sprintKeys.stats(sprintId),
    queryFn: async (): Promise<SprintStats> => {
      const response = await api.get<SprintStats>(`/sprints/${sprintId}/stats`)
      return response.data
    },
    enabled: !!sprintId,
    staleTime: 60 * 1000,
  })

  // Computed
  const sprint = computed(() => sprintQuery.data.value)
  const stats = computed(() => statsQuery.data.value)
  const progress = computed(() => {
    if (!stats.value) return 0
    const { totalPoints, completedPoints } = stats.value
    return totalPoints > 0 ? (completedPoints / totalPoints) * 100 : 0
  })

  return {
    sprint,
    stats,
    progress,
    
    isLoading: sprintQuery.isLoading,
    isLoadingStats: statsQuery.isLoading,
    
    error: sprintQuery.error,
    statsError: statsQuery.error,
    
    refetch: () => {
      sprintQuery.refetch()
      statsQuery.refetch()
    },
  }
}

export default useSprints
```

**Step 4: Create useIssues composable**

`packages/ui/src/client/composables/useIssues.ts`:

```typescript
import { computed, ref, watch } from 'vue'
import { useQuery, useMutation, useQueryClient, useInfiniteQuery } from '@tanstack/vue-query'
import { useApi } from './useApi'
import { boardKeys } from './useBoard'
import { sprintKeys } from './useSprints'

/**
 * Issue priority levels
 */
export type IssuePriority = 'highest' | 'high' | 'medium' | 'low' | 'lowest'

/**
 * Issue types
 */
export type IssueType = 'story' | 'task' | 'bug' | 'epic' | 'subtask'

/**
 * Issue data
 */
export interface Issue {
  id: string
  key: string
  type: IssueType
  title: string
  description?: string
  status: string
  priority: IssuePriority
  labels: string[]
  assignee?: string
  reporter?: string
  storyPoints?: number
  sprintId?: string
  epicId?: string
  parentId?: string
  subtasks?: string[]
  blockedBy?: string[]
  blocks?: string[]
  createdAt: string
  updatedAt: string
  resolvedAt?: string
}

/**
 * Issue creation input
 */
export interface CreateIssueInput {
  type: IssueType
  title: string
  description?: string
  status?: string
  priority?: IssuePriority
  labels?: string[]
  assignee?: string
  storyPoints?: number
  sprintId?: string
  epicId?: string
  parentId?: string
}

/**
 * Issue update input
 */
export interface UpdateIssueInput {
  title?: string
  description?: string
  status?: string
  priority?: IssuePriority
  labels?: string[]
  assignee?: string
  storyPoints?: number
  sprintId?: string
  epicId?: string
}

/**
 * Issue filters
 */
export interface IssueFilters {
  status?: string | string[]
  type?: IssueType | IssueType[]
  priority?: IssuePriority | IssuePriority[]
  labels?: string[]
  assignee?: string
  sprintId?: string
  epicId?: string
  search?: string
  sortBy?: 'createdAt' | 'updatedAt' | 'priority' | 'status'
  sortOrder?: 'asc' | 'desc'
}

/**
 * Paginated response
 */
export interface PaginatedIssues {
  issues: Issue[]
  total: number
  page: number
  pageSize: number
  hasMore: boolean
}

// Query keys
export const issueKeys = {
  all: ['issues'] as const,
  lists: () => [...issueKeys.all, 'list'] as const,
  list: (filters: IssueFilters) => [...issueKeys.lists(), filters] as const,
  infinite: (filters: IssueFilters) => [...issueKeys.all, 'infinite', filters] as const,
  details: () => [...issueKeys.all, 'detail'] as const,
  detail: (id: string) => [...issueKeys.details(), id] as const,
  byStatus: (status: string) => [...issueKeys.all, 'byStatus', status] as const,
  bySprint: (sprintId: string) => [...issueKeys.all, 'bySprint', sprintId] as const,
  backlog: () => [...issueKeys.all, 'backlog'] as const,
}

/**
 * Convert filters to query params
 */
function filtersToParams(filters: IssueFilters): Record<string, string> {
  const params: Record<string, string> = {}

  if (filters.status) {
    params.status = Array.isArray(filters.status) 
      ? filters.status.join(',') 
      : filters.status
  }
  if (filters.type) {
    params.type = Array.isArray(filters.type) 
      ? filters.type.join(',') 
      : filters.type
  }
  if (filters.priority) {
    params.priority = Array.isArray(filters.priority) 
      ? filters.priority.join(',') 
      : filters.priority
  }
  if (filters.labels?.length) {
    params.labels = filters.labels.join(',')
  }
  if (filters.assignee) {
    params.assignee = filters.assignee
  }
  if (filters.sprintId) {
    params.sprintId = filters.sprintId
  }
  if (filters.epicId) {
    params.epicId = filters.epicId
  }
  if (filters.search) {
    params.search = filters.search
  }
  if (filters.sortBy) {
    params.sortBy = filters.sortBy
  }
  if (filters.sortOrder) {
    params.sortOrder = filters.sortOrder
  }

  return params
}

/**
 * Composable for issue management
 */
export function useIssues(filters: IssueFilters = {}) {
  const api = useApi()
  const queryClient = useQueryClient()

  /**
   * Fetch issues with filters
   */
  const issuesQuery = useQuery({
    queryKey: issueKeys.list(filters),
    queryFn: async (): Promise<Issue[]> => {
      const params = filtersToParams(filters)
      const response = await api.get<Issue[]>('/issues', { params })
      return response.data
    },
  })

  /**
   * Create a new issue
   */
  const createMutation = useMutation({
    mutationFn: async (input: CreateIssueInput): Promise<Issue> => {
      const response = await api.post<Issue>('/issues', input)
      return response.data
    },
    onSuccess: (data) => {
      // Add to cache
      queryClient.setQueryData(issueKeys.detail(data.id), data)
      // Invalidate lists
      queryClient.invalidateQueries({ queryKey: issueKeys.lists() })
      queryClient.invalidateQueries({ queryKey: boardKeys.stats() })
      if (data.sprintId) {
        queryClient.invalidateQueries({ 
          queryKey: sprintKeys.detail(data.sprintId) 
        })
      }
    },
  })

  /**
   * Update an issue
   */
  const updateMutation = useMutation({
    mutationFn: async ({ 
      id, 
      updates 
    }: { 
      id: string
      updates: UpdateIssueInput 
    }): Promise<Issue> => {
      const response = await api.patch<Issue>(`/issues/${id}`, updates)
      return response.data
    },
    onSuccess: (data, { id }) => {
      queryClient.setQueryData(issueKeys.detail(id), data)
      queryClient.invalidateQueries({ queryKey: issueKeys.lists() })
      queryClient.invalidateQueries({ queryKey: boardKeys.stats() })
    },
  })

  /**
   * Update issue status (optimistic update)
   */
  const updateStatusMutation = useMutation({
    mutationFn: async ({ 
      id, 
      status 
    }: { 
      id: string
      status: string 
    }): Promise<Issue> => {
      const response = await api.patch<Issue>(`/issues/${id}`, { status })
      return response.data
    },
    onMutate: async ({ id, status }) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: issueKeys.detail(id) })

      // Snapshot the previous value
      const previousIssue = queryClient.getQueryData<Issue>(issueKeys.detail(id))

      // Optimistically update
      if (previousIssue) {
        queryClient.setQueryData(issueKeys.detail(id), {
          ...previousIssue,
          status,
          updatedAt: new Date().toISOString(),
        })
      }

      return { previousIssue }
    },
    onError: (_err, { id }, context) => {
      // Rollback on error
      if (context?.previousIssue) {
        queryClient.setQueryData(issueKeys.detail(id), context.previousIssue)
      }
    },
    onSettled: (_, __, { id }) => {
      queryClient.invalidateQueries({ queryKey: issueKeys.detail(id) })
      queryClient.invalidateQueries({ queryKey: issueKeys.lists() })
      queryClient.invalidateQueries({ queryKey: boardKeys.stats() })
    },
  })

  /**
   * Delete an issue
   */
  const deleteMutation = useMutation({
    mutationFn: async (id: string): Promise<void> => {
      await api.delete(`/issues/${id}`)
    },
    onSuccess: (_, id) => {
      queryClient.removeQueries({ queryKey: issueKeys.detail(id) })
      queryClient.invalidateQueries({ queryKey: issueKeys.lists() })
      queryClient.invalidateQueries({ queryKey: boardKeys.stats() })
    },
  })

  /**
   * Bulk update issues
   */
  const bulkUpdateMutation = useMutation({
    mutationFn: async ({ 
      ids, 
      updates 
    }: { 
      ids: string[]
      updates: UpdateIssueInput 
    }): Promise<Issue[]> => {
      const response = await api.patch<Issue[]>('/issues/bulk', {
        ids,
        updates,
      })
      return response.data
    },
    onSuccess: (data) => {
      data.forEach((issue) => {
        queryClient.setQueryData(issueKeys.detail(issue.id), issue)
      })
      queryClient.invalidateQueries({ queryKey: issueKeys.lists() })
      queryClient.invalidateQueries({ queryKey: boardKeys.stats() })
    },
  })

  /**
   * Move issue to sprint
   */
  const moveToSprintMutation = useMutation({
    mutationFn: async ({ 
      issueId, 
      sprintId 
    }: { 
      issueId: string
      sprintId: string | null 
    }): Promise<Issue> => {
      const response = await api.patch<Issue>(`/issues/${issueId}`, {
        sprintId,
      })
      return response.data
    },
    onSuccess: (data) => {
      queryClient.setQueryData(issueKeys.detail(data.id), data)
      queryClient.invalidateQueries({ queryKey: issueKeys.lists() })
      queryClient.invalidateQueries({ queryKey: sprintKeys.lists() })
    },
  })

  /**
   * Reorder issues (for backlog ordering)
   */
  const reorderMutation = useMutation({
    mutationFn: async (issueIds: string[]): Promise<void> => {
      await api.post('/issues/reorder', { issueIds })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: issueKeys.backlog() })
    },
  })

  // Computed
  const issues = computed(() => issuesQuery.data.value ?? [])
  const issueCount = computed(() => issues.value.length)

  return {
    // Data
    issues,
    issueCount,
    
    // Loading states
    isLoading: issuesQuery.isLoading,
    isFetching: issuesQuery.isFetching,
    
    // Errors
    error: issuesQuery.error,
    
    // Create
    create: createMutation.mutate,
    createAsync: createMutation.mutateAsync,
    isCreating: createMutation.isPending,
    
    // Update
    update: updateMutation.mutate,
    updateAsync: updateMutation.mutateAsync,
    isUpdating: updateMutation.isPending,
    
    // Update status
    updateStatus: updateStatusMutation.mutate,
    updateStatusAsync: updateStatusMutation.mutateAsync,
    isUpdatingStatus: updateStatusMutation.isPending,
    
    // Delete
    delete: deleteMutation.mutate,
    deleteAsync: deleteMutation.mutateAsync,
    isDeleting: deleteMutation.isPending,
    
    // Bulk update
    bulkUpdate: bulkUpdateMutation.mutate,
    bulkUpdateAsync: bulkUpdateMutation.mutateAsync,
    isBulkUpdating: bulkUpdateMutation.isPending,
    
    // Move to sprint
    moveToSprint: moveToSprintMutation.mutate,
    moveToSprintAsync: moveToSprintMutation.mutateAsync,
    isMovingToSprint: moveToSprintMutation.isPending,
    
    // Reorder
    reorder: reorderMutation.mutate,
    reorderAsync: reorderMutation.mutateAsync,
    isReordering: reorderMutation.isPending,
    
    // Utilities
    refetch: issuesQuery.refetch,
  }
}

/**
 * Composable for a single issue
 */
export function useIssue(issueId: string) {
  const api = useApi()
  const queryClient = useQueryClient()

  /**
   * Fetch issue details
   */
  const issueQuery = useQuery({
    queryKey: issueKeys.detail(issueId),
    queryFn: async (): Promise<Issue> => {
      const response = await api.get<Issue>(`/issues/${issueId}`)
      return response.data
    },
    enabled: !!issueId,
  })

  const issue = computed(() => issueQuery.data.value)

  return {
    issue,
    isLoading: issueQuery.isLoading,
    error: issueQuery.error,
    refetch: issueQuery.refetch,
  }
}

/**
 * Composable for backlog issues (not in any sprint)
 */
export function useBacklog() {
  const api = useApi()
  const queryClient = useQueryClient()

  /**
   * Fetch backlog issues
   */
  const backlogQuery = useQuery({
    queryKey: issueKeys.backlog(),
    queryFn: async (): Promise<Issue[]> => {
      const response = await api.get<Issue[]>('/issues/backlog')
      return response.data
    },
  })

  const issues = computed(() => backlogQuery.data.value ?? [])
  const totalPoints = computed(() => 
    issues.value.reduce((sum, issue) => sum + (issue.storyPoints ?? 0), 0)
  )

  return {
    issues,
    totalPoints,
    issueCount: computed(() => issues.value.length),
    isLoading: backlogQuery.isLoading,
    error: backlogQuery.error,
    refetch: backlogQuery.refetch,
  }
}

/**
 * Composable for issues grouped by status (for Kanban board)
 */
export function useKanbanIssues(sprintId?: string) {
  const api = useApi()

  const filters: IssueFilters = sprintId ? { sprintId } : {}

  const issuesQuery = useQuery({
    queryKey: [...issueKeys.list(filters), 'kanban'] as const,
    queryFn: async (): Promise<Issue[]> => {
      const params = filtersToParams(filters)
      const response = await api.get<Issue[]>('/issues', { params })
      return response.data
    },
  })

  /**
   * Group issues by status
   */
  const issuesByStatus = computed(() => {
    const grouped: Record<string, Issue[]> = {}
    
    for (const issue of issuesQuery.data.value ?? []) {
      if (!grouped[issue.status]) {
        grouped[issue.status] = []
      }
      grouped[issue.status].push(issue)
    }
    
    return grouped
  })

  /**
   * Get issues for a specific status
   */
  function getIssuesForStatus(status: string): Issue[] {
    return issuesByStatus.value[status] ?? []
  }

  /**
   * Get issue count for a specific status
   */
  function getCountForStatus(status: string): number {
    return getIssuesForStatus(status).length
  }

  return {
    issues: issuesQuery.data,
    issuesByStatus,
    getIssuesForStatus,
    getCountForStatus,
    isLoading: issuesQuery.isLoading,
    error: issuesQuery.error,
    refetch: issuesQuery.refetch,
  }
}

export default useIssues
```

**Step 5: Commit**

```bash
git add packages/ui/src/client/main.ts
git add packages/ui/src/client/composables/useBoard.ts
git add packages/ui/src/client/composables/useSprints.ts
git add packages/ui/src/client/composables/useIssues.ts
git commit -m "feat(ui): add Vue Query setup and domain composables (useBoard, useSprints, useIssues)"
```

---

## Task 13: Layout principal

**Files:**
- Modify: `packages/ui/src/client/App.vue`
- Create: `packages/ui/src/client/components/Sidebar.vue`
- Create: `packages/ui/src/client/components/Header.vue`
- Create: `packages/ui/src/client/components/ConnectionStatus.vue`

**Description:** Layout estilo Linear: sidebar izquierdo minimalista con iconos, header con titulo de vista y selector de sprint, indicador de conexion WS.

**Step 1: Create Sidebar component**

`packages/ui/src/client/components/Sidebar.vue`:

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  LayoutGrid,
  List,
  Zap,
  Settings,
  ChevronLeft,
  ChevronRight,
} from 'lucide-vue-next'
import { cn } from '@/lib/utils'

interface NavItem {
  name: string
  path: string
  icon: typeof LayoutGrid
}

const props = defineProps<{
  collapsed?: boolean
}>()

const emit = defineEmits<{
  'update:collapsed': [value: boolean]
}>()

const route = useRoute()
const router = useRouter()

const navItems: NavItem[] = [
  { name: 'Kanban', path: '/kanban', icon: LayoutGrid },
  { name: 'Backlog', path: '/backlog', icon: List },
  { name: 'Sprint', path: '/sprint', icon: Zap },
  { name: 'Settings', path: '/settings', icon: Settings },
]

const isActive = (path: string) => route.path === path

const toggleCollapse = () => {
  emit('update:collapsed', !props.collapsed)
}

const navigate = (path: string) => {
  router.push(path)
}
</script>

<template>
  <aside
    :class="cn(
      'flex flex-col h-full bg-zinc-950 border-r border-zinc-800 transition-all duration-200',
      collapsed ? 'w-16' : 'w-56'
    )"
  >
    <!-- Logo -->
    <div
      :class="cn(
        'flex items-center h-14 px-4 border-b border-zinc-800',
        collapsed ? 'justify-center' : 'justify-between'
      )"
    >
      <div v-if="!collapsed" class="flex items-center gap-2">
        <div class="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center">
          <span class="text-white text-sm font-bold">SC</span>
        </div>
        <span class="text-zinc-100 font-semibold text-sm">Scrum Claude</span>
      </div>
      <div v-else class="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center">
        <span class="text-white text-sm font-bold">SC</span>
      </div>
    </div>

    <!-- Navigation -->
    <nav class="flex-1 py-4 px-2">
      <ul class="space-y-1">
        <li v-for="item in navItems" :key="item.path">
          <button
            @click="navigate(item.path)"
            :class="cn(
              'w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
              isActive(item.path)
                ? 'bg-zinc-800 text-zinc-100'
                : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/50',
              collapsed && 'justify-center px-0'
            )"
          >
            <component :is="item.icon" class="w-5 h-5 shrink-0" />
            <span v-if="!collapsed">{{ item.name }}</span>
          </button>
        </li>
      </ul>
    </nav>

    <!-- Collapse toggle -->
    <div class="p-2 border-t border-zinc-800">
      <button
        @click="toggleCollapse"
        class="w-full flex items-center justify-center p-2 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 rounded-lg transition-colors"
      >
        <ChevronLeft v-if="!collapsed" class="w-5 h-5" />
        <ChevronRight v-else class="w-5 h-5" />
      </button>
    </div>
  </aside>
</template>
```

**Step 2: Create Header component**

`packages/ui/src/client/components/Header.vue`:

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { ChevronDown } from 'lucide-vue-next'
import { useSprints } from '@/composables/useSprints'
import ConnectionStatus from './ConnectionStatus.vue'

const route = useRoute()
const { activeSprint, sprints, isLoading } = useSprints()

const pageTitle = computed(() => {
  const titles: Record<string, string> = {
    '/kanban': 'Kanban Board',
    '/backlog': 'Backlog',
    '/sprint': 'Sprint',
    '/settings': 'Settings',
  }
  return titles[route.path] || 'Scrum Claude'
})

const sprintOptions = computed(() => {
  return sprints.value.filter(s => s.status === 'active' || s.status === 'planned')
})

const selectedSprint = computed(() => activeSprint.value)

const emit = defineEmits<{
  'sprint-change': [sprintId: string | null]
}>()

const onSprintChange = (event: Event) => {
  const target = event.target as HTMLSelectElement
  emit('sprint-change', target.value || null)
}
</script>

<template>
  <header class="h-14 bg-zinc-950 border-b border-zinc-800 flex items-center justify-between px-6">
    <!-- Page title -->
    <div class="flex items-center gap-4">
      <h1 class="text-zinc-100 text-lg font-semibold">{{ pageTitle }}</h1>
    </div>

    <!-- Right side -->
    <div class="flex items-center gap-4">
      <!-- Sprint selector -->
      <div v-if="route.path !== '/settings'" class="relative">
        <select
          :value="selectedSprint?.id || ''"
          @change="onSprintChange"
          :disabled="isLoading"
          class="appearance-none bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-1.5 pr-8 text-sm text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <option value="">All Issues</option>
          <option
            v-for="sprint in sprintOptions"
            :key="sprint.id"
            :value="sprint.id"
          >
            {{ sprint.name }}
          </option>
        </select>
        <ChevronDown class="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 pointer-events-none" />
      </div>

      <!-- Connection status -->
      <ConnectionStatus />
    </div>
  </header>
</template>
```

**Step 3: Create ConnectionStatus component**

`packages/ui/src/client/components/ConnectionStatus.vue`:

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { Wifi, WifiOff, Loader2 } from 'lucide-vue-next'
import { useWebSocket } from '@/composables/useWebSocket'
import { cn } from '@/lib/utils'

const { status } = useWebSocket()

const statusConfig = computed(() => {
  switch (status.value) {
    case 'connected':
      return {
        icon: Wifi,
        color: 'text-emerald-500',
        bgColor: 'bg-emerald-500/10',
        label: 'Connected',
      }
    case 'connecting':
      return {
        icon: Loader2,
        color: 'text-amber-500',
        bgColor: 'bg-amber-500/10',
        label: 'Connecting...',
        animate: true,
      }
    case 'disconnected':
    default:
      return {
        icon: WifiOff,
        color: 'text-red-500',
        bgColor: 'bg-red-500/10',
        label: 'Disconnected',
      }
  }
})
</script>

<template>
  <div
    :class="cn(
      'flex items-center gap-2 px-2.5 py-1 rounded-full text-xs font-medium',
      statusConfig.bgColor,
      statusConfig.color
    )"
  >
    <component
      :is="statusConfig.icon"
      :class="cn('w-3.5 h-3.5', statusConfig.animate && 'animate-spin')"
    />
    <span class="hidden sm:inline">{{ statusConfig.label }}</span>
  </div>
</template>
```

**Step 4: Update App.vue with layout**

`packages/ui/src/client/App.vue`:

```vue
<script setup lang="ts">
import { ref, provide } from 'vue'
import { RouterView } from 'vue-router'
import Sidebar from './components/Sidebar.vue'
import Header from './components/Header.vue'
import { useWebSocket } from './composables/useWebSocket'

// Initialize WebSocket connection
const { connect } = useWebSocket()
connect()

// Sidebar state
const sidebarCollapsed = ref(false)

// Selected sprint for filtering
const selectedSprintId = ref<string | null>(null)

// Provide sprint filter to child components
provide('selectedSprintId', selectedSprintId)

const onSprintChange = (sprintId: string | null) => {
  selectedSprintId.value = sprintId
}
</script>

<template>
  <div class="flex h-screen bg-zinc-950 text-zinc-100">
    <!-- Sidebar -->
    <Sidebar
      v-model:collapsed="sidebarCollapsed"
    />

    <!-- Main content -->
    <div class="flex-1 flex flex-col min-w-0">
      <!-- Header -->
      <Header @sprint-change="onSprintChange" />

      <!-- Page content -->
      <main class="flex-1 overflow-auto p-6">
        <RouterView />
      </main>
    </div>
  </div>
</template>

<style>
/* Global scrollbar styling */
::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

::-webkit-scrollbar-track {
  background: transparent;
}

::-webkit-scrollbar-thumb {
  background: #3f3f46;
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: #52525b;
}

/* Firefox scrollbar */
* {
  scrollbar-width: thin;
  scrollbar-color: #3f3f46 transparent;
}
</style>
```

**Step 5: Commit**

```bash
git add packages/ui/src/client/App.vue
git add packages/ui/src/client/components/Sidebar.vue
git add packages/ui/src/client/components/Header.vue
git add packages/ui/src/client/components/ConnectionStatus.vue
git commit -m "feat(ui): add main layout with Sidebar, Header, and ConnectionStatus components"
```

---

## Task 14: Componentes Shadcn base

**Files:**
- Create: `packages/ui/src/client/components/ui/button.vue`
- Create: `packages/ui/src/client/components/ui/card.vue`
- Create: `packages/ui/src/client/components/ui/badge.vue`
- Create: `packages/ui/src/client/components/ui/dialog.vue`
- Create: `packages/ui/src/client/components/ui/input.vue`
- Create: `packages/ui/src/client/components/ui/textarea.vue`
- Create: `packages/ui/src/client/components/ui/select.vue`
- Create: `packages/ui/src/client/components/ui/sonner.vue`

**Description:** Componentes basados en radix-vue + Tailwind. Estilo minimalista.

**Step 1: Create Button component**

`packages/ui/src/client/components/ui/button.vue`:

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center whitespace-nowrap rounded-lg text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950 disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        default: 'bg-indigo-600 text-white hover:bg-indigo-500',
        destructive: 'bg-red-600 text-white hover:bg-red-500',
        outline: 'border border-zinc-700 bg-transparent hover:bg-zinc-800 hover:text-zinc-100',
        secondary: 'bg-zinc-800 text-zinc-100 hover:bg-zinc-700',
        ghost: 'hover:bg-zinc-800 hover:text-zinc-100',
        link: 'text-indigo-400 underline-offset-4 hover:underline',
      },
      size: {
        default: 'h-9 px-4 py-2',
        sm: 'h-8 rounded-md px-3 text-xs',
        lg: 'h-10 rounded-lg px-8',
        icon: 'h-9 w-9',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
)

type ButtonVariants = VariantProps<typeof buttonVariants>

interface Props {
  variant?: ButtonVariants['variant']
  size?: ButtonVariants['size']
  asChild?: boolean
  disabled?: boolean
  type?: 'button' | 'submit' | 'reset'
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'default',
  size: 'default',
  asChild: false,
  disabled: false,
  type: 'button',
})

const classes = computed(() => cn(buttonVariants({ variant: props.variant, size: props.size })))
</script>

<template>
  <button
    :type="type"
    :disabled="disabled"
    :class="classes"
  >
    <slot />
  </button>
</template>
```

**Step 2: Create Card component**

`packages/ui/src/client/components/ui/card.vue`:

```vue
<script setup lang="ts">
import { cn } from '@/lib/utils'

interface Props {
  class?: string
}

const props = defineProps<Props>()
</script>

<template>
  <div
    :class="cn(
      'rounded-xl border border-zinc-800 bg-zinc-900 text-zinc-100',
      props.class
    )"
  >
    <slot />
  </div>
</template>
```

Create additional card sub-components:

`packages/ui/src/client/components/ui/card-header.vue`:

```vue
<script setup lang="ts">
import { cn } from '@/lib/utils'

interface Props {
  class?: string
}

const props = defineProps<Props>()
</script>

<template>
  <div :class="cn('flex flex-col space-y-1.5 p-4', props.class)">
    <slot />
  </div>
</template>
```

`packages/ui/src/client/components/ui/card-title.vue`:

```vue
<script setup lang="ts">
import { cn } from '@/lib/utils'

interface Props {
  class?: string
}

const props = defineProps<Props>()
</script>

<template>
  <h3 :class="cn('text-lg font-semibold leading-none tracking-tight', props.class)">
    <slot />
  </h3>
</template>
```

`packages/ui/src/client/components/ui/card-content.vue`:

```vue
<script setup lang="ts">
import { cn } from '@/lib/utils'

interface Props {
  class?: string
}

const props = defineProps<Props>()
</script>

<template>
  <div :class="cn('p-4 pt-0', props.class)">
    <slot />
  </div>
</template>
```

`packages/ui/src/client/components/ui/card-footer.vue`:

```vue
<script setup lang="ts">
import { cn } from '@/lib/utils'

interface Props {
  class?: string
}

const props = defineProps<Props>()
</script>

<template>
  <div :class="cn('flex items-center p-4 pt-0', props.class)">
    <slot />
  </div>
</template>
```

**Step 3: Create Badge component**

`packages/ui/src/client/components/ui/badge.vue`:

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const badgeVariants = cva(
  'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium transition-colors',
  {
    variants: {
      variant: {
        default: 'bg-indigo-600/20 text-indigo-400 border border-indigo-600/30',
        secondary: 'bg-zinc-800 text-zinc-300 border border-zinc-700',
        destructive: 'bg-red-600/20 text-red-400 border border-red-600/30',
        success: 'bg-emerald-600/20 text-emerald-400 border border-emerald-600/30',
        warning: 'bg-amber-600/20 text-amber-400 border border-amber-600/30',
        outline: 'border border-zinc-700 text-zinc-300',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
)

type BadgeVariants = VariantProps<typeof badgeVariants>

interface Props {
  variant?: BadgeVariants['variant']
  class?: string
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'default',
})

const classes = computed(() => cn(badgeVariants({ variant: props.variant }), props.class))
</script>

<template>
  <span :class="classes">
    <slot />
  </span>
</template>
```

**Step 4: Create Dialog component**

`packages/ui/src/client/components/ui/dialog.vue`:

```vue
<script setup lang="ts">
import {
  DialogRoot,
  DialogTrigger,
  DialogPortal,
  DialogOverlay,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from 'radix-vue'
import { X } from 'lucide-vue-next'
import { cn } from '@/lib/utils'

interface Props {
  open?: boolean
  modal?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  modal: true,
})

const emit = defineEmits<{
  'update:open': [value: boolean]
}>()
</script>

<template>
  <DialogRoot
    :open="open"
    :modal="modal"
    @update:open="emit('update:open', $event)"
  >
    <slot />
  </DialogRoot>
</template>
```

`packages/ui/src/client/components/ui/dialog-trigger.vue`:

```vue
<script setup lang="ts">
import { DialogTrigger } from 'radix-vue'
</script>

<template>
  <DialogTrigger as-child>
    <slot />
  </DialogTrigger>
</template>
```

`packages/ui/src/client/components/ui/dialog-content.vue`:

```vue
<script setup lang="ts">
import {
  DialogPortal,
  DialogOverlay,
  DialogContent,
  DialogClose,
} from 'radix-vue'
import { X } from 'lucide-vue-next'
import { cn } from '@/lib/utils'

interface Props {
  class?: string
  showClose?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  showClose: true,
})
</script>

<template>
  <DialogPortal>
    <DialogOverlay
      class="fixed inset-0 z-50 bg-black/80 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0"
    />
    <DialogContent
      :class="cn(
        'fixed left-[50%] top-[50%] z-50 w-full max-w-lg translate-x-[-50%] translate-y-[-50%] rounded-xl border border-zinc-800 bg-zinc-900 p-6 shadow-xl duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%]',
        props.class
      )"
    >
      <slot />
      <DialogClose
        v-if="showClose"
        class="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-zinc-950 transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:pointer-events-none"
      >
        <X class="h-4 w-4 text-zinc-400" />
        <span class="sr-only">Close</span>
      </DialogClose>
    </DialogContent>
  </DialogPortal>
</template>
```

`packages/ui/src/client/components/ui/dialog-header.vue`:

```vue
<script setup lang="ts">
import { cn } from '@/lib/utils'

interface Props {
  class?: string
}

const props = defineProps<Props>()
</script>

<template>
  <div :class="cn('flex flex-col space-y-2 text-center sm:text-left', props.class)">
    <slot />
  </div>
</template>
```

`packages/ui/src/client/components/ui/dialog-title.vue`:

```vue
<script setup lang="ts">
import { DialogTitle } from 'radix-vue'
import { cn } from '@/lib/utils'

interface Props {
  class?: string
}

const props = defineProps<Props>()
</script>

<template>
  <DialogTitle :class="cn('text-lg font-semibold text-zinc-100', props.class)">
    <slot />
  </DialogTitle>
</template>
```

`packages/ui/src/client/components/ui/dialog-description.vue`:

```vue
<script setup lang="ts">
import { DialogDescription } from 'radix-vue'
import { cn } from '@/lib/utils'

interface Props {
  class?: string
}

const props = defineProps<Props>()
</script>

<template>
  <DialogDescription :class="cn('text-sm text-zinc-400', props.class)">
    <slot />
  </DialogDescription>
</template>
```

`packages/ui/src/client/components/ui/dialog-footer.vue`:

```vue
<script setup lang="ts">
import { cn } from '@/lib/utils'

interface Props {
  class?: string
}

const props = defineProps<Props>()
</script>

<template>
  <div :class="cn('flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2 mt-6', props.class)">
    <slot />
  </div>
</template>
```

**Step 5: Create Input component**

`packages/ui/src/client/components/ui/input.vue`:

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { cn } from '@/lib/utils'

interface Props {
  modelValue?: string | number
  type?: string
  placeholder?: string
  disabled?: boolean
  class?: string
}

const props = withDefaults(defineProps<Props>(), {
  type: 'text',
  disabled: false,
})

const emit = defineEmits<{
  'update:modelValue': [value: string | number]
}>()

const inputValue = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value as string | number),
})
</script>

<template>
  <input
    v-model="inputValue"
    :type="type"
    :placeholder="placeholder"
    :disabled="disabled"
    :class="cn(
      'flex h-9 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:cursor-not-allowed disabled:opacity-50',
      props.class
    )"
  />
</template>
```

**Step 6: Create Textarea component**

`packages/ui/src/client/components/ui/textarea.vue`:

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { cn } from '@/lib/utils'

interface Props {
  modelValue?: string
  placeholder?: string
  disabled?: boolean
  rows?: number
  class?: string
}

const props = withDefaults(defineProps<Props>(), {
  disabled: false,
  rows: 3,
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const textareaValue = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value as string),
})
</script>

<template>
  <textarea
    v-model="textareaValue"
    :placeholder="placeholder"
    :disabled="disabled"
    :rows="rows"
    :class="cn(
      'flex min-h-[80px] w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:cursor-not-allowed disabled:opacity-50 resize-none',
      props.class
    )"
  />
</template>
```

**Step 7: Create Select component**

`packages/ui/src/client/components/ui/select.vue`:

```vue
<script setup lang="ts">
import {
  SelectRoot,
  SelectTrigger,
  SelectValue,
  SelectPortal,
  SelectContent,
  SelectViewport,
  SelectItem,
  SelectItemText,
  SelectItemIndicator,
} from 'radix-vue'
import { Check, ChevronDown } from 'lucide-vue-next'
import { cn } from '@/lib/utils'

interface Option {
  value: string
  label: string
  disabled?: boolean
}

interface Props {
  modelValue?: string
  options: Option[]
  placeholder?: string
  disabled?: boolean
  class?: string
}

const props = withDefaults(defineProps<Props>(), {
  placeholder: 'Select an option',
  disabled: false,
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()
</script>

<template>
  <SelectRoot
    :model-value="modelValue"
    :disabled="disabled"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <SelectTrigger
      :class="cn(
        'flex h-9 w-full items-center justify-between rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:cursor-not-allowed disabled:opacity-50',
        props.class
      )"
    >
      <SelectValue :placeholder="placeholder" />
      <ChevronDown class="h-4 w-4 opacity-50" />
    </SelectTrigger>

    <SelectPortal>
      <SelectContent
        class="relative z-50 min-w-[8rem] overflow-hidden rounded-lg border border-zinc-700 bg-zinc-900 text-zinc-100 shadow-xl data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95"
        :side-offset="4"
        position="popper"
      >
        <SelectViewport class="p-1">
          <SelectItem
            v-for="option in options"
            :key="option.value"
            :value="option.value"
            :disabled="option.disabled"
            class="relative flex w-full cursor-pointer select-none items-center rounded-md py-1.5 pl-8 pr-2 text-sm outline-none focus:bg-zinc-800 data-[disabled]:pointer-events-none data-[disabled]:opacity-50"
          >
            <SelectItemIndicator class="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
              <Check class="h-4 w-4" />
            </SelectItemIndicator>
            <SelectItemText>{{ option.label }}</SelectItemText>
          </SelectItem>
        </SelectViewport>
      </SelectContent>
    </SelectPortal>
  </SelectRoot>
</template>
```

**Step 8: Create Sonner (Toast) component**

First install sonner-vue package (add to package.json):

```json
{
  "dependencies": {
    "vue-sonner": "^1.2.1"
  }
}
```

`packages/ui/src/client/components/ui/sonner.vue`:

```vue
<script setup lang="ts">
import { Toaster } from 'vue-sonner'
</script>

<template>
  <Toaster
    position="bottom-right"
    :toast-options="{
      classes: {
        toast: 'group toast bg-zinc-900 text-zinc-100 border border-zinc-800 shadow-xl',
        title: 'text-zinc-100 font-medium',
        description: 'text-zinc-400 text-sm',
        actionButton: 'bg-indigo-600 text-white hover:bg-indigo-500',
        cancelButton: 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700',
        closeButton: 'bg-zinc-800 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-700',
        success: 'border-emerald-600/30',
        error: 'border-red-600/30',
        warning: 'border-amber-600/30',
        info: 'border-indigo-600/30',
      },
    }"
    rich-colors
    close-button
  />
</template>
```

**Step 9: Create index barrel file**

`packages/ui/src/client/components/ui/index.ts`:

```typescript
// Button
export { default as Button } from './button.vue'

// Card
export { default as Card } from './card.vue'
export { default as CardHeader } from './card-header.vue'
export { default as CardTitle } from './card-title.vue'
export { default as CardContent } from './card-content.vue'
export { default as CardFooter } from './card-footer.vue'

// Badge
export { default as Badge } from './badge.vue'

// Dialog
export { default as Dialog } from './dialog.vue'
export { default as DialogTrigger } from './dialog-trigger.vue'
export { default as DialogContent } from './dialog-content.vue'
export { default as DialogHeader } from './dialog-header.vue'
export { default as DialogTitle } from './dialog-title.vue'
export { default as DialogDescription } from './dialog-description.vue'
export { default as DialogFooter } from './dialog-footer.vue'

// Input
export { default as Input } from './input.vue'

// Textarea
export { default as Textarea } from './textarea.vue'

// Select
export { default as Select } from './select.vue'

// Sonner (Toast)
export { default as Sonner } from './sonner.vue'
export { toast } from 'vue-sonner'
```

**Step 10: Commit**

```bash
git add packages/ui/src/client/components/ui/
git commit -m "feat(ui): add Shadcn-style base components (Button, Card, Badge, Dialog, Input, Textarea, Select, Sonner)"
```

---

## Task 15: IssueCard component

**Files:**
- Create: `packages/ui/src/client/components/IssueCard.vue`

**Description:** Card compacta: numero, titulo, badges (labels, priority), estimate en circulo, avatar assignee. Click abre modal.

**Step 1: Create IssueCard component**

`packages/ui/src/client/components/IssueCard.vue`:

```vue
<script setup lang="ts">
import { computed } from 'vue'
import {
  Bug,
  BookOpen,
  CheckSquare,
  Layers,
  ListTodo,
  ArrowUp,
  ArrowDown,
  Minus,
  User,
} from 'lucide-vue-next'
import { Badge } from '@/components/ui'
import { cn } from '@/lib/utils'
import type { Issue, IssuePriority, IssueType } from '@/composables/useIssues'

interface Props {
  issue: Issue
  dragging?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  dragging: false,
})

const emit = defineEmits<{
  click: [issue: Issue]
}>()

// Issue type icon and color mapping
const typeConfig: Record<IssueType, { icon: typeof Bug; color: string; bgColor: string }> = {
  bug: { icon: Bug, color: 'text-red-400', bgColor: 'bg-red-400/10' },
  story: { icon: BookOpen, color: 'text-emerald-400', bgColor: 'bg-emerald-400/10' },
  task: { icon: CheckSquare, color: 'text-indigo-400', bgColor: 'bg-indigo-400/10' },
  epic: { icon: Layers, color: 'text-purple-400', bgColor: 'bg-purple-400/10' },
  subtask: { icon: ListTodo, color: 'text-zinc-400', bgColor: 'bg-zinc-400/10' },
}

// Priority icon and color mapping
const priorityConfig: Record<IssuePriority, { icon: typeof ArrowUp; color: string; label: string }> = {
  highest: { icon: ArrowUp, color: 'text-red-500', label: 'Highest' },
  high: { icon: ArrowUp, color: 'text-orange-500', label: 'High' },
  medium: { icon: Minus, color: 'text-amber-500', label: 'Medium' },
  low: { icon: ArrowDown, color: 'text-blue-500', label: 'Low' },
  lowest: { icon: ArrowDown, color: 'text-zinc-500', label: 'Lowest' },
}

const typeInfo = computed(() => typeConfig[props.issue.type] || typeConfig.task)
const priorityInfo = computed(() => priorityConfig[props.issue.priority] || priorityConfig.medium)

// Get initials from assignee name
const assigneeInitials = computed(() => {
  if (!props.issue.assignee) return null
  const parts = props.issue.assignee.split(/[\s._-]+/)
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase()
  }
  return props.issue.assignee.substring(0, 2).toUpperCase()
})

// Generate consistent color for assignee avatar based on name
const avatarColor = computed(() => {
  if (!props.issue.assignee) return 'bg-zinc-700'
  const colors = [
    'bg-indigo-600',
    'bg-emerald-600',
    'bg-amber-600',
    'bg-rose-600',
    'bg-cyan-600',
    'bg-violet-600',
    'bg-pink-600',
    'bg-teal-600',
  ]
  const hash = props.issue.assignee.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)
  return colors[hash % colors.length]
})

// Visible labels (limit to 2)
const visibleLabels = computed(() => props.issue.labels.slice(0, 2))
const remainingLabels = computed(() => Math.max(0, props.issue.labels.length - 2))

const handleClick = () => {
  emit('click', props.issue)
}
</script>

<template>
  <div
    @click="handleClick"
    :class="cn(
      'group relative bg-zinc-900 border border-zinc-800 rounded-lg p-3 cursor-pointer transition-all duration-150',
      'hover:border-zinc-700 hover:bg-zinc-800/50',
      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500',
      dragging && 'opacity-50 rotate-2 scale-105 shadow-2xl border-indigo-500'
    )"
    tabindex="0"
    role="button"
    :aria-label="`Issue ${issue.key}: ${issue.title}`"
  >
    <!-- Top row: Key + Priority -->
    <div class="flex items-center justify-between mb-2">
      <div class="flex items-center gap-1.5">
        <!-- Type icon -->
        <div :class="cn('p-1 rounded', typeInfo.bgColor)">
          <component :is="typeInfo.icon" :class="cn('w-3 h-3', typeInfo.color)" />
        </div>
        <!-- Issue key -->
        <span class="text-xs font-medium text-zinc-400">{{ issue.key }}</span>
      </div>

      <!-- Priority -->
      <div class="flex items-center gap-1" :title="priorityInfo.label">
        <component :is="priorityInfo.icon" :class="cn('w-3.5 h-3.5', priorityInfo.color)" />
      </div>
    </div>

    <!-- Title -->
    <h4 class="text-sm text-zinc-100 font-medium line-clamp-2 mb-2 leading-snug">
      {{ issue.title }}
    </h4>

    <!-- Bottom row: Labels + Estimate + Assignee -->
    <div class="flex items-center justify-between gap-2">
      <!-- Labels -->
      <div class="flex items-center gap-1 flex-1 min-w-0">
        <Badge
          v-for="label in visibleLabels"
          :key="label"
          variant="secondary"
          class="text-[10px] px-1.5 py-0 truncate max-w-[80px]"
        >
          {{ label }}
        </Badge>
        <span
          v-if="remainingLabels > 0"
          class="text-[10px] text-zinc-500"
        >
          +{{ remainingLabels }}
        </span>
      </div>

      <div class="flex items-center gap-2 shrink-0">
        <!-- Story points estimate -->
        <div
          v-if="issue.storyPoints !== undefined"
          class="w-5 h-5 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center"
          :title="`${issue.storyPoints} story points`"
        >
          <span class="text-[10px] font-medium text-zinc-300">{{ issue.storyPoints }}</span>
        </div>

        <!-- Assignee avatar -->
        <div
          v-if="assigneeInitials"
          :class="cn(
            'w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-medium text-white',
            avatarColor
          )"
          :title="issue.assignee"
        >
          {{ assigneeInitials }}
        </div>
        <div
          v-else
          class="w-5 h-5 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center"
          title="Unassigned"
        >
          <User class="w-3 h-3 text-zinc-500" />
        </div>
      </div>
    </div>

    <!-- Hover overlay effect -->
    <div
      class="absolute inset-0 rounded-lg bg-gradient-to-t from-indigo-600/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
    />
  </div>
</template>

<style scoped>
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
```

**Step 2: Commit**

```bash
git add packages/ui/src/client/components/IssueCard.vue
git commit -m "feat(ui): add IssueCard component with type/priority icons, labels, estimate, and assignee avatar"
```

---

## Task 16: KanbanView con columnas

**Files:**
- Modify: `packages/ui/src/client/views/KanbanView.vue`
- Create: `packages/ui/src/client/components/KanbanColumn.vue`

Vista Kanban: columnas por estado (Backlog, Todo, In Progress, In Review, Done, Blocked). Cada columna muestra contador de issues y sum de story points.

**Step 1: Crear KanbanColumn.vue**

`packages/ui/src/client/components/KanbanColumn.vue`:

```vue
<script setup lang="ts">
import { computed } from 'vue'
import type { Issue } from '../lib/types'
import IssueCard from './IssueCard.vue'
import { cn } from '../lib/utils'

interface Props {
  status: string
  title: string
  issues: Issue[]
  color?: string
}

const props = withDefaults(defineProps<Props>(), {
  color: 'zinc'
})

const emit = defineEmits<{
  issueClick: [issue: Issue]
}>()

// Calculate total story points for the column
const totalPoints = computed(() => {
  return props.issues.reduce((sum, issue) => sum + (issue.storyPoints || 0), 0)
})

// Status color mapping
const statusColors: Record<string, { bg: string; border: string; text: string; dot: string }> = {
  backlog: {
    bg: 'bg-zinc-900/50',
    border: 'border-zinc-700',
    text: 'text-zinc-400',
    dot: 'bg-zinc-500'
  },
  todo: {
    bg: 'bg-zinc-900/50',
    border: 'border-blue-900/50',
    text: 'text-blue-400',
    dot: 'bg-blue-500'
  },
  'in-progress': {
    bg: 'bg-zinc-900/50',
    border: 'border-amber-900/50',
    text: 'text-amber-400',
    dot: 'bg-amber-500'
  },
  'in-review': {
    bg: 'bg-zinc-900/50',
    border: 'border-purple-900/50',
    text: 'text-purple-400',
    dot: 'bg-purple-500'
  },
  done: {
    bg: 'bg-zinc-900/50',
    border: 'border-green-900/50',
    text: 'text-green-400',
    dot: 'bg-green-500'
  },
  blocked: {
    bg: 'bg-zinc-900/50',
    border: 'border-red-900/50',
    text: 'text-red-400',
    dot: 'bg-red-500'
  }
}

const colorScheme = computed(() => statusColors[props.status] || statusColors.backlog)
</script>

<template>
  <div
    :class="cn(
      'flex flex-col w-72 min-w-72 rounded-lg border',
      colorScheme.bg,
      colorScheme.border
    )"
  >
    <!-- Column Header -->
    <div class="flex items-center justify-between p-3 border-b border-zinc-800">
      <div class="flex items-center gap-2">
        <!-- Status dot -->
        <div :class="cn('w-2 h-2 rounded-full', colorScheme.dot)" />
        <!-- Title -->
        <h3 :class="cn('text-sm font-semibold uppercase tracking-wide', colorScheme.text)">
          {{ title }}
        </h3>
        <!-- Issue count -->
        <span class="px-1.5 py-0.5 text-xs font-medium rounded bg-zinc-800 text-zinc-400">
          {{ issues.length }}
        </span>
      </div>

      <!-- Story points sum -->
      <div
        v-if="totalPoints > 0"
        class="flex items-center gap-1 text-xs text-zinc-500"
        title="Total story points"
      >
        <svg
          class="w-3 h-3"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M13 10V3L4 14h7v7l9-11h-7z"
          />
        </svg>
        <span>{{ totalPoints }}</span>
      </div>
    </div>

    <!-- Issues List -->
    <div class="flex-1 p-2 space-y-2 overflow-y-auto max-h-[calc(100vh-200px)]">
      <IssueCard
        v-for="issue in issues"
        :key="issue.key"
        :issue="issue"
        @click="emit('issueClick', issue)"
      />

      <!-- Empty state -->
      <div
        v-if="issues.length === 0"
        class="flex items-center justify-center h-20 text-sm text-zinc-600 border border-dashed border-zinc-800 rounded-lg"
      >
        No issues
      </div>
    </div>
  </div>
</template>
```

**Step 2: Modificar KanbanView.vue**

`packages/ui/src/client/views/KanbanView.vue`:

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import KanbanColumn from '../components/KanbanColumn.vue'
import type { Issue } from '../lib/types'
import { Loader2, AlertCircle, RefreshCw } from 'lucide-vue-next'

// API base URL
const API_BASE = import.meta.env.DEV ? 'http://localhost:3456/api' : '/api'

// Fetch issues from API
const { data: issues, isLoading, error, refetch } = useQuery({
  queryKey: ['issues'],
  queryFn: async (): Promise<Issue[]> => {
    const response = await fetch(`${API_BASE}/issues`)
    if (!response.ok) {
      throw new Error('Failed to fetch issues')
    }
    return response.json()
  }
})

// Column definitions with status mapping
const columns = [
  { status: 'backlog', title: 'Backlog' },
  { status: 'todo', title: 'To Do' },
  { status: 'in-progress', title: 'In Progress' },
  { status: 'in-review', title: 'In Review' },
  { status: 'done', title: 'Done' },
  { status: 'blocked', title: 'Blocked' }
]

// Group issues by status
const issuesByStatus = computed(() => {
  const grouped: Record<string, Issue[]> = {}

  // Initialize all columns
  columns.forEach(col => {
    grouped[col.status] = []
  })

  // Group issues
  if (issues.value) {
    issues.value.forEach(issue => {
      const status = issue.status?.toLowerCase().replace(/_/g, '-') || 'backlog'
      if (grouped[status]) {
        grouped[status].push(issue)
      } else {
        // If status doesn't match any column, put in backlog
        grouped['backlog'].push(issue)
      }
    })
  }

  return grouped
})

// Selected issue for modal
const selectedIssue = ref<Issue | null>(null)

function handleIssueClick(issue: Issue) {
  selectedIssue.value = issue
  // TODO: Open issue modal (Task 18)
  console.log('Issue clicked:', issue.key)
}
</script>

<template>
  <div class="h-full flex flex-col">
    <!-- Header -->
    <div class="flex items-center justify-between px-6 py-4 border-b border-zinc-800">
      <div>
        <h1 class="text-xl font-semibold text-zinc-100">Kanban Board</h1>
        <p class="text-sm text-zinc-500 mt-0.5">
          Drag and drop issues to change their status
        </p>
      </div>

      <button
        @click="() => refetch()"
        class="flex items-center gap-2 px-3 py-1.5 text-sm text-zinc-400 hover:text-zinc-200 bg-zinc-800 hover:bg-zinc-700 rounded-md transition-colors"
      >
        <RefreshCw class="w-4 h-4" />
        Refresh
      </button>
    </div>

    <!-- Loading State -->
    <div
      v-if="isLoading"
      class="flex-1 flex items-center justify-center"
    >
      <div class="flex flex-col items-center gap-3 text-zinc-500">
        <Loader2 class="w-8 h-8 animate-spin" />
        <span>Loading issues...</span>
      </div>
    </div>

    <!-- Error State -->
    <div
      v-else-if="error"
      class="flex-1 flex items-center justify-center"
    >
      <div class="flex flex-col items-center gap-3 text-red-400">
        <AlertCircle class="w-8 h-8" />
        <span>Failed to load issues</span>
        <button
          @click="() => refetch()"
          class="px-4 py-2 text-sm bg-red-900/50 hover:bg-red-900/70 rounded-md transition-colors"
        >
          Try Again
        </button>
      </div>
    </div>

    <!-- Kanban Board -->
    <div
      v-else
      class="flex-1 overflow-x-auto p-4"
    >
      <div class="flex gap-4 h-full min-w-max">
        <KanbanColumn
          v-for="column in columns"
          :key="column.status"
          :status="column.status"
          :title="column.title"
          :issues="issuesByStatus[column.status] || []"
          @issue-click="handleIssueClick"
        />
      </div>
    </div>
  </div>
</template>
```

**Step 3: Commit**

```bash
git add packages/ui/src/client/components/KanbanColumn.vue packages/ui/src/client/views/KanbanView.vue
git commit -m "feat(ui): add KanbanView with columns showing issue count and story points"
```

---

## Task 17: Drag & drop

**Files:**
- Modify: `packages/ui/src/client/components/KanbanColumn.vue`

Integrar vuedraggable para mover issues entre columnas. Al soltar, llamar API moveIssue. Optimistic update.

**Step 1: Modificar KanbanColumn.vue con drag & drop**

`packages/ui/src/client/components/KanbanColumn.vue`:

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import draggable from 'vuedraggable'
import type { Issue } from '../lib/types'
import IssueCard from './IssueCard.vue'
import { cn } from '../lib/utils'

interface Props {
  status: string
  title: string
  issues: Issue[]
  color?: string
}

const props = withDefaults(defineProps<Props>(), {
  color: 'zinc'
})

const emit = defineEmits<{
  issueClick: [issue: Issue]
  issueMoved: [issue: Issue, fromStatus: string, toStatus: string]
  issuesUpdated: [issues: Issue[]]
}>()

// Local copy of issues for drag operations
const localIssues = computed({
  get: () => props.issues,
  set: (value) => emit('issuesUpdated', value)
})

// Drag state
const isDragging = ref(false)

// Calculate total story points for the column
const totalPoints = computed(() => {
  return props.issues.reduce((sum, issue) => sum + (issue.storyPoints || 0), 0)
})

// Status color mapping
const statusColors: Record<string, { bg: string; border: string; text: string; dot: string; dropzone: string }> = {
  backlog: {
    bg: 'bg-zinc-900/50',
    border: 'border-zinc-700',
    text: 'text-zinc-400',
    dot: 'bg-zinc-500',
    dropzone: 'border-zinc-500'
  },
  todo: {
    bg: 'bg-zinc-900/50',
    border: 'border-blue-900/50',
    text: 'text-blue-400',
    dot: 'bg-blue-500',
    dropzone: 'border-blue-500'
  },
  'in-progress': {
    bg: 'bg-zinc-900/50',
    border: 'border-amber-900/50',
    text: 'text-amber-400',
    dot: 'bg-amber-500',
    dropzone: 'border-amber-500'
  },
  'in-review': {
    bg: 'bg-zinc-900/50',
    border: 'border-purple-900/50',
    text: 'text-purple-400',
    dot: 'bg-purple-500',
    dropzone: 'border-purple-500'
  },
  done: {
    bg: 'bg-zinc-900/50',
    border: 'border-green-900/50',
    text: 'text-green-400',
    dot: 'bg-green-500',
    dropzone: 'border-green-500'
  },
  blocked: {
    bg: 'bg-zinc-900/50',
    border: 'border-red-900/50',
    text: 'text-red-400',
    dot: 'bg-red-500',
    dropzone: 'border-red-500'
  }
}

const colorScheme = computed(() => statusColors[props.status] || statusColors.backlog)

// Handle drag start
function onDragStart() {
  isDragging.value = true
}

// Handle drag end
function onDragEnd() {
  isDragging.value = false
}

// Handle item added to this column (moved from another column)
function onAdd(evt: { item: HTMLElement; oldIndex: number; newIndex: number }) {
  const issueKey = evt.item.dataset.issueKey
  const fromStatus = evt.item.dataset.fromStatus

  if (issueKey && fromStatus && fromStatus !== props.status) {
    const issue = props.issues.find(i => i.key === issueKey)
    if (issue) {
      emit('issueMoved', issue, fromStatus, props.status)
    }
  }
}
</script>

<template>
  <div
    :class="cn(
      'flex flex-col w-72 min-w-72 rounded-lg border transition-all duration-200',
      colorScheme.bg,
      colorScheme.border,
      isDragging && 'ring-2 ring-offset-2 ring-offset-zinc-950'
    )"
  >
    <!-- Column Header -->
    <div class="flex items-center justify-between p-3 border-b border-zinc-800">
      <div class="flex items-center gap-2">
        <!-- Status dot -->
        <div :class="cn('w-2 h-2 rounded-full', colorScheme.dot)" />
        <!-- Title -->
        <h3 :class="cn('text-sm font-semibold uppercase tracking-wide', colorScheme.text)">
          {{ title }}
        </h3>
        <!-- Issue count -->
        <span class="px-1.5 py-0.5 text-xs font-medium rounded bg-zinc-800 text-zinc-400">
          {{ issues.length }}
        </span>
      </div>

      <!-- Story points sum -->
      <div
        v-if="totalPoints > 0"
        class="flex items-center gap-1 text-xs text-zinc-500"
        title="Total story points"
      >
        <svg
          class="w-3 h-3"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M13 10V3L4 14h7v7l9-11h-7z"
          />
        </svg>
        <span>{{ totalPoints }}</span>
      </div>
    </div>

    <!-- Issues List with Drag & Drop -->
    <draggable
      v-model="localIssues"
      :group="{ name: 'issues', pull: true, put: true }"
      item-key="key"
      ghost-class="opacity-50"
      drag-class="rotate-3"
      chosen-class="ring-2 ring-indigo-500"
      animation="200"
      class="flex-1 p-2 space-y-2 overflow-y-auto max-h-[calc(100vh-200px)] min-h-[100px]"
      @start="onDragStart"
      @end="onDragEnd"
      @add="onAdd"
    >
      <template #item="{ element: issue }">
        <div
          :data-issue-key="issue.key"
          :data-from-status="status"
        >
          <IssueCard
            :issue="issue"
            @click="emit('issueClick', issue)"
          />
        </div>
      </template>

      <!-- Empty state / drop zone -->
      <template #footer>
        <div
          v-if="issues.length === 0"
          :class="cn(
            'flex items-center justify-center h-20 text-sm text-zinc-600 border-2 border-dashed rounded-lg transition-colors',
            isDragging ? colorScheme.dropzone : 'border-zinc-800'
          )"
        >
          {{ isDragging ? 'Drop here' : 'No issues' }}
        </div>
      </template>
    </draggable>
  </div>
</template>

<style scoped>
.sortable-ghost {
  opacity: 0.5;
}

.sortable-drag {
  cursor: grabbing;
}
</style>
```

**Step 2: Actualizar KanbanView.vue para manejar drag & drop**

`packages/ui/src/client/views/KanbanView.vue`:

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query'
import KanbanColumn from '../components/KanbanColumn.vue'
import type { Issue } from '../lib/types'
import { Loader2, AlertCircle, RefreshCw } from 'lucide-vue-next'
import { useToast } from '../composables/useToast'

// API base URL
const API_BASE = import.meta.env.DEV ? 'http://localhost:3456/api' : '/api'

const queryClient = useQueryClient()
const { toast } = useToast()

// Fetch issues from API
const { data: issues, isLoading, error, refetch } = useQuery({
  queryKey: ['issues'],
  queryFn: async (): Promise<Issue[]> => {
    const response = await fetch(`${API_BASE}/issues`)
    if (!response.ok) {
      throw new Error('Failed to fetch issues')
    }
    return response.json()
  }
})

// Mutation for moving issues
const moveIssueMutation = useMutation({
  mutationFn: async ({ issueKey, newStatus }: { issueKey: string; newStatus: string }) => {
    const response = await fetch(`${API_BASE}/issues/${issueKey}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus })
    })
    if (!response.ok) {
      throw new Error('Failed to move issue')
    }
    return response.json()
  },
  onSuccess: () => {
    // Invalidate and refetch issues
    queryClient.invalidateQueries({ queryKey: ['issues'] })
  },
  onError: (error) => {
    toast({
      title: 'Error',
      description: 'Failed to move issue. Please try again.',
      variant: 'destructive'
    })
    // Refetch to restore correct state
    queryClient.invalidateQueries({ queryKey: ['issues'] })
  }
})

// Column definitions with status mapping
const columns = [
  { status: 'backlog', title: 'Backlog' },
  { status: 'todo', title: 'To Do' },
  { status: 'in-progress', title: 'In Progress' },
  { status: 'in-review', title: 'In Review' },
  { status: 'done', title: 'Done' },
  { status: 'blocked', title: 'Blocked' }
]

// Local issues state for optimistic updates
const localIssues = ref<Issue[]>([])

// Watch for changes in fetched issues
import { watch } from 'vue'
watch(
  () => issues.value,
  (newIssues) => {
    if (newIssues) {
      localIssues.value = [...newIssues]
    }
  },
  { immediate: true }
)

// Group issues by status
const issuesByStatus = computed(() => {
  const grouped: Record<string, Issue[]> = {}

  // Initialize all columns
  columns.forEach(col => {
    grouped[col.status] = []
  })

  // Group issues
  localIssues.value.forEach(issue => {
    const status = issue.status?.toLowerCase().replace(/_/g, '-') || 'backlog'
    if (grouped[status]) {
      grouped[status].push(issue)
    } else {
      // If status doesn't match any column, put in backlog
      grouped['backlog'].push(issue)
    }
  })

  return grouped
})

// Selected issue for modal
const selectedIssue = ref<Issue | null>(null)

function handleIssueClick(issue: Issue) {
  selectedIssue.value = issue
  // TODO: Open issue modal (Task 18)
  console.log('Issue clicked:', issue.key)
}

// Handle issue moved between columns
function handleIssueMoved(issue: Issue, fromStatus: string, toStatus: string) {
  // Optimistic update - already done by vuedraggable
  // Update local state
  const issueIndex = localIssues.value.findIndex(i => i.key === issue.key)
  if (issueIndex !== -1) {
    localIssues.value[issueIndex] = {
      ...localIssues.value[issueIndex],
      status: toStatus
    }
  }

  // Call API
  moveIssueMutation.mutate({
    issueKey: issue.key,
    newStatus: toStatus
  })

  toast({
    title: 'Issue moved',
    description: `${issue.key} moved to ${toStatus.replace('-', ' ')}`
  })
}

// Handle issues updated in a column (reordering within column)
function handleIssuesUpdated(status: string, updatedIssues: Issue[]) {
  // Update local state to reflect new order
  const otherIssues = localIssues.value.filter(i => {
    const issueStatus = i.status?.toLowerCase().replace(/_/g, '-') || 'backlog'
    return issueStatus !== status
  })
  localIssues.value = [...otherIssues, ...updatedIssues]
}
</script>

<template>
  <div class="h-full flex flex-col">
    <!-- Header -->
    <div class="flex items-center justify-between px-6 py-4 border-b border-zinc-800">
      <div>
        <h1 class="text-xl font-semibold text-zinc-100">Kanban Board</h1>
        <p class="text-sm text-zinc-500 mt-0.5">
          Drag and drop issues to change their status
        </p>
      </div>

      <button
        @click="() => refetch()"
        :disabled="isLoading"
        class="flex items-center gap-2 px-3 py-1.5 text-sm text-zinc-400 hover:text-zinc-200 bg-zinc-800 hover:bg-zinc-700 rounded-md transition-colors disabled:opacity-50"
      >
        <RefreshCw :class="cn('w-4 h-4', isLoading && 'animate-spin')" />
        Refresh
      </button>
    </div>

    <!-- Loading State -->
    <div
      v-if="isLoading && localIssues.length === 0"
      class="flex-1 flex items-center justify-center"
    >
      <div class="flex flex-col items-center gap-3 text-zinc-500">
        <Loader2 class="w-8 h-8 animate-spin" />
        <span>Loading issues...</span>
      </div>
    </div>

    <!-- Error State -->
    <div
      v-else-if="error && localIssues.length === 0"
      class="flex-1 flex items-center justify-center"
    >
      <div class="flex flex-col items-center gap-3 text-red-400">
        <AlertCircle class="w-8 h-8" />
        <span>Failed to load issues</span>
        <button
          @click="() => refetch()"
          class="px-4 py-2 text-sm bg-red-900/50 hover:bg-red-900/70 rounded-md transition-colors"
        >
          Try Again
        </button>
      </div>
    </div>

    <!-- Kanban Board -->
    <div
      v-else
      class="flex-1 overflow-x-auto p-4"
    >
      <div class="flex gap-4 h-full min-w-max">
        <KanbanColumn
          v-for="column in columns"
          :key="column.status"
          :status="column.status"
          :title="column.title"
          :issues="issuesByStatus[column.status] || []"
          @issue-click="handleIssueClick"
          @issue-moved="handleIssueMoved"
          @issues-updated="(issues) => handleIssuesUpdated(column.status, issues)"
        />
      </div>
    </div>
  </div>
</template>
```

**Step 3: Commit**

```bash
git add packages/ui/src/client/components/KanbanColumn.vue packages/ui/src/client/views/KanbanView.vue
git commit -m "feat(ui): add drag and drop support with vuedraggable and optimistic updates"
```

---

## Task 18: IssueModal

**Files:**
- Create: `packages/ui/src/client/components/IssueModal.vue`
- Create: `packages/ui/src/client/composables/useIssueModal.ts`

Dialog para crear/editar issue. Campos: titulo, descripcion (con markdown preview), tipo, prioridad, estimate (fibonacci), labels, assignee, sprint. Botones guardar/cancelar/eliminar.

**Step 1: Crear useIssueModal.ts composable**

`packages/ui/src/client/composables/useIssueModal.ts`:

```typescript
import { ref, computed, shallowRef } from 'vue'
import type { Issue } from '../lib/types'

export interface IssueFormData {
  key?: string
  title: string
  description: string
  type: 'story' | 'bug' | 'task' | 'epic'
  priority: 'critical' | 'high' | 'medium' | 'low'
  storyPoints?: number
  labels: string[]
  assignee?: string
  sprint?: string
  status: string
}

const isOpen = ref(false)
const mode = ref<'create' | 'edit'>('create')
const currentIssue = shallowRef<Issue | null>(null)

const formData = ref<IssueFormData>({
  title: '',
  description: '',
  type: 'task',
  priority: 'medium',
  storyPoints: undefined,
  labels: [],
  assignee: undefined,
  sprint: undefined,
  status: 'backlog'
})

const fibonacciPoints = [1, 2, 3, 5, 8, 13, 21]

const isEditMode = computed(() => mode.value === 'edit')
const isCreateMode = computed(() => mode.value === 'create')

function openCreate(defaultValues?: Partial<IssueFormData>) {
  mode.value = 'create'
  currentIssue.value = null
  formData.value = {
    title: '',
    description: '',
    type: 'task',
    priority: 'medium',
    storyPoints: undefined,
    labels: [],
    assignee: undefined,
    sprint: undefined,
    status: 'backlog',
    ...defaultValues
  }
  isOpen.value = true
}

function openEdit(issue: Issue) {
  mode.value = 'edit'
  currentIssue.value = issue
  formData.value = {
    key: issue.key,
    title: issue.title,
    description: issue.description || '',
    type: issue.type || 'task',
    priority: issue.priority || 'medium',
    storyPoints: issue.storyPoints,
    labels: issue.labels || [],
    assignee: issue.assignee,
    sprint: issue.sprint,
    status: issue.status || 'backlog'
  }
  isOpen.value = true
}

function close() {
  isOpen.value = false
  currentIssue.value = null
}

function reset() {
  formData.value = {
    title: '',
    description: '',
    type: 'task',
    priority: 'medium',
    storyPoints: undefined,
    labels: [],
    assignee: undefined,
    sprint: undefined,
    status: 'backlog'
  }
}

export function useIssueModal() {
  return {
    isOpen,
    mode,
    currentIssue,
    formData,
    fibonacciPoints,
    isEditMode,
    isCreateMode,
    openCreate,
    openEdit,
    close,
    reset
  }
}
```

**Step 2: Crear IssueModal.vue**

`packages/ui/src/client/components/IssueModal.vue`:

```vue
<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useMutation, useQueryClient, useQuery } from '@tanstack/vue-query'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from './ui/dialog'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { Textarea } from './ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from './ui/select'
import { Badge } from './ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs'
import { useIssueModal } from '../composables/useIssueModal'
import { useToast } from '../composables/useToast'
import { marked } from 'marked'
import {
  Bug,
  Bookmark,
  CheckSquare,
  Layers,
  AlertTriangle,
  ArrowUp,
  Minus,
  ArrowDown,
  X,
  Trash2,
  Save,
  Loader2
} from 'lucide-vue-next'
import { cn } from '../lib/utils'

const API_BASE = import.meta.env.DEV ? 'http://localhost:3456/api' : '/api'

const {
  isOpen,
  mode,
  currentIssue,
  formData,
  fibonacciPoints,
  isEditMode,
  isCreateMode,
  close
} = useIssueModal()

const queryClient = useQueryClient()
const { toast } = useToast()

// Tab state for description
const descriptionTab = ref<'write' | 'preview'>('write')

// Label input
const newLabel = ref('')

// Fetch sprints for dropdown
const { data: sprints } = useQuery({
  queryKey: ['sprints'],
  queryFn: async () => {
    const response = await fetch(`${API_BASE}/sprints`)
    if (!response.ok) throw new Error('Failed to fetch sprints')
    return response.json()
  }
})

// Fetch team members for assignee dropdown
const { data: teamMembers } = useQuery({
  queryKey: ['team-members'],
  queryFn: async () => {
    const response = await fetch(`${API_BASE}/team-members`)
    if (!response.ok) return []
    return response.json()
  }
})

// Create issue mutation
const createMutation = useMutation({
  mutationFn: async (data: typeof formData.value) => {
    const response = await fetch(`${API_BASE}/issues`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })
    if (!response.ok) throw new Error('Failed to create issue')
    return response.json()
  },
  onSuccess: (newIssue) => {
    queryClient.invalidateQueries({ queryKey: ['issues'] })
    toast({
      title: 'Issue created',
      description: `${newIssue.key} has been created successfully.`
    })
    close()
  },
  onError: () => {
    toast({
      title: 'Error',
      description: 'Failed to create issue. Please try again.',
      variant: 'destructive'
    })
  }
})

// Update issue mutation
const updateMutation = useMutation({
  mutationFn: async (data: typeof formData.value) => {
    const response = await fetch(`${API_BASE}/issues/${data.key}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })
    if (!response.ok) throw new Error('Failed to update issue')
    return response.json()
  },
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['issues'] })
    toast({
      title: 'Issue updated',
      description: 'Changes have been saved successfully.'
    })
    close()
  },
  onError: () => {
    toast({
      title: 'Error',
      description: 'Failed to update issue. Please try again.',
      variant: 'destructive'
    })
  }
})

// Delete issue mutation
const deleteMutation = useMutation({
  mutationFn: async (key: string) => {
    const response = await fetch(`${API_BASE}/issues/${key}`, {
      method: 'DELETE'
    })
    if (!response.ok) throw new Error('Failed to delete issue')
    return response.json()
  },
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['issues'] })
    toast({
      title: 'Issue deleted',
      description: 'Issue has been deleted successfully.'
    })
    close()
  },
  onError: () => {
    toast({
      title: 'Error',
      description: 'Failed to delete issue. Please try again.',
      variant: 'destructive'
    })
  }
})

// Loading state
const isLoading = computed(() =>
  createMutation.isPending.value ||
  updateMutation.isPending.value ||
  deleteMutation.isPending.value
)

// Rendered markdown preview
const markdownPreview = computed(() => {
  if (!formData.value.description) return '<p class="text-zinc-500">Nothing to preview</p>'
  return marked(formData.value.description)
})

// Type options
const typeOptions = [
  { value: 'story', label: 'Story', icon: Bookmark, color: 'text-green-400' },
  { value: 'bug', label: 'Bug', icon: Bug, color: 'text-red-400' },
  { value: 'task', label: 'Task', icon: CheckSquare, color: 'text-blue-400' },
  { value: 'epic', label: 'Epic', icon: Layers, color: 'text-purple-400' }
]

// Priority options
const priorityOptions = [
  { value: 'critical', label: 'Critical', icon: AlertTriangle, color: 'text-red-500' },
  { value: 'high', label: 'High', icon: ArrowUp, color: 'text-orange-400' },
  { value: 'medium', label: 'Medium', icon: Minus, color: 'text-yellow-400' },
  { value: 'low', label: 'Low', icon: ArrowDown, color: 'text-green-400' }
]

// Add label
function addLabel() {
  const label = newLabel.value.trim()
  if (label && !formData.value.labels.includes(label)) {
    formData.value.labels.push(label)
    newLabel.value = ''
  }
}

// Remove label
function removeLabel(label: string) {
  formData.value.labels = formData.value.labels.filter(l => l !== label)
}

// Handle save
function handleSave() {
  if (!formData.value.title.trim()) {
    toast({
      title: 'Validation error',
      description: 'Title is required.',
      variant: 'destructive'
    })
    return
  }

  if (isCreateMode.value) {
    createMutation.mutate(formData.value)
  } else {
    updateMutation.mutate(formData.value)
  }
}

// Handle delete
function handleDelete() {
  if (currentIssue.value?.key) {
    deleteMutation.mutate(currentIssue.value.key)
  }
}

// Reset description tab when modal opens
watch(isOpen, (open) => {
  if (open) {
    descriptionTab.value = 'write'
  }
})
</script>

<template>
  <Dialog v-model:open="isOpen">
    <DialogContent class="max-w-2xl max-h-[90vh] overflow-y-auto bg-zinc-900 border-zinc-800">
      <DialogHeader>
        <DialogTitle class="text-zinc-100">
          {{ isCreateMode ? 'Create Issue' : `Edit ${currentIssue?.key}` }}
        </DialogTitle>
        <DialogDescription class="text-zinc-500">
          {{ isCreateMode ? 'Create a new issue for your project.' : 'Update issue details.' }}
        </DialogDescription>
      </DialogHeader>

      <div class="space-y-6 py-4">
        <!-- Title -->
        <div class="space-y-2">
          <Label for="title" class="text-zinc-300">Title *</Label>
          <Input
            id="title"
            v-model="formData.title"
            placeholder="Issue title"
            class="bg-zinc-800 border-zinc-700 text-zinc-100 placeholder:text-zinc-500"
          />
        </div>

        <!-- Description with Markdown -->
        <div class="space-y-2">
          <Label class="text-zinc-300">Description</Label>
          <Tabs v-model="descriptionTab" class="w-full">
            <TabsList class="bg-zinc-800 border-zinc-700">
              <TabsTrigger value="write" class="data-[state=active]:bg-zinc-700">
                Write
              </TabsTrigger>
              <TabsTrigger value="preview" class="data-[state=active]:bg-zinc-700">
                Preview
              </TabsTrigger>
            </TabsList>
            <TabsContent value="write" class="mt-2">
              <Textarea
                v-model="formData.description"
                placeholder="Describe the issue... (Markdown supported)"
                class="min-h-[150px] bg-zinc-800 border-zinc-700 text-zinc-100 placeholder:text-zinc-500 font-mono text-sm"
              />
            </TabsContent>
            <TabsContent value="preview" class="mt-2">
              <div
                class="min-h-[150px] p-3 rounded-md bg-zinc-800 border border-zinc-700 prose prose-invert prose-sm max-w-none"
                v-html="markdownPreview"
              />
            </TabsContent>
          </Tabs>
        </div>

        <!-- Type and Priority Row -->
        <div class="grid grid-cols-2 gap-4">
          <!-- Type -->
          <div class="space-y-2">
            <Label class="text-zinc-300">Type</Label>
            <Select v-model="formData.type">
              <SelectTrigger class="bg-zinc-800 border-zinc-700 text-zinc-100">
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent class="bg-zinc-800 border-zinc-700">
                <SelectItem
                  v-for="type in typeOptions"
                  :key="type.value"
                  :value="type.value"
                  class="text-zinc-100"
                >
                  <div class="flex items-center gap-2">
                    <component :is="type.icon" :class="cn('w-4 h-4', type.color)" />
                    {{ type.label }}
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <!-- Priority -->
          <div class="space-y-2">
            <Label class="text-zinc-300">Priority</Label>
            <Select v-model="formData.priority">
              <SelectTrigger class="bg-zinc-800 border-zinc-700 text-zinc-100">
                <SelectValue placeholder="Select priority" />
              </SelectTrigger>
              <SelectContent class="bg-zinc-800 border-zinc-700">
                <SelectItem
                  v-for="priority in priorityOptions"
                  :key="priority.value"
                  :value="priority.value"
                  class="text-zinc-100"
                >
                  <div class="flex items-center gap-2">
                    <component :is="priority.icon" :class="cn('w-4 h-4', priority.color)" />
                    {{ priority.label }}
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <!-- Story Points -->
        <div class="space-y-2">
          <Label class="text-zinc-300">Story Points (Fibonacci)</Label>
          <div class="flex flex-wrap gap-2">
            <button
              v-for="point in fibonacciPoints"
              :key="point"
              type="button"
              @click="formData.storyPoints = formData.storyPoints === point ? undefined : point"
              :class="cn(
                'w-10 h-10 rounded-full border-2 text-sm font-medium transition-all',
                formData.storyPoints === point
                  ? 'bg-indigo-600 border-indigo-500 text-white'
                  : 'bg-zinc-800 border-zinc-700 text-zinc-400 hover:border-zinc-600'
              )"
            >
              {{ point }}
            </button>
          </div>
        </div>

        <!-- Labels -->
        <div class="space-y-2">
          <Label class="text-zinc-300">Labels</Label>
          <div class="flex flex-wrap gap-2 mb-2">
            <Badge
              v-for="label in formData.labels"
              :key="label"
              variant="secondary"
              class="gap-1"
            >
              {{ label }}
              <button
                type="button"
                @click="removeLabel(label)"
                class="ml-1 hover:text-red-400"
              >
                <X class="w-3 h-3" />
              </button>
            </Badge>
          </div>
          <div class="flex gap-2">
            <Input
              v-model="newLabel"
              placeholder="Add a label"
              class="bg-zinc-800 border-zinc-700 text-zinc-100 placeholder:text-zinc-500"
              @keyup.enter="addLabel"
            />
            <Button
              type="button"
              variant="secondary"
              @click="addLabel"
            >
              Add
            </Button>
          </div>
        </div>

        <!-- Assignee and Sprint Row -->
        <div class="grid grid-cols-2 gap-4">
          <!-- Assignee -->
          <div class="space-y-2">
            <Label class="text-zinc-300">Assignee</Label>
            <Select v-model="formData.assignee">
              <SelectTrigger class="bg-zinc-800 border-zinc-700 text-zinc-100">
                <SelectValue placeholder="Unassigned" />
              </SelectTrigger>
              <SelectContent class="bg-zinc-800 border-zinc-700">
                <SelectItem value="" class="text-zinc-400">
                  Unassigned
                </SelectItem>
                <SelectItem
                  v-for="member in teamMembers"
                  :key="member.id || member.name"
                  :value="member.name"
                  class="text-zinc-100"
                >
                  {{ member.name }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <!-- Sprint -->
          <div class="space-y-2">
            <Label class="text-zinc-300">Sprint</Label>
            <Select v-model="formData.sprint">
              <SelectTrigger class="bg-zinc-800 border-zinc-700 text-zinc-100">
                <SelectValue placeholder="No sprint" />
              </SelectTrigger>
              <SelectContent class="bg-zinc-800 border-zinc-700">
                <SelectItem value="" class="text-zinc-400">
                  Backlog (No sprint)
                </SelectItem>
                <SelectItem
                  v-for="sprint in sprints"
                  :key="sprint.id || sprint.name"
                  :value="sprint.name"
                  class="text-zinc-100"
                >
                  {{ sprint.name }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <DialogFooter class="flex justify-between">
        <div>
          <Button
            v-if="isEditMode"
            type="button"
            variant="destructive"
            @click="handleDelete"
            :disabled="isLoading"
          >
            <Trash2 class="w-4 h-4 mr-2" />
            Delete
          </Button>
        </div>
        <div class="flex gap-2">
          <Button
            type="button"
            variant="ghost"
            @click="close"
            :disabled="isLoading"
          >
            Cancel
          </Button>
          <Button
            type="button"
            @click="handleSave"
            :disabled="isLoading"
          >
            <Loader2 v-if="isLoading" class="w-4 h-4 mr-2 animate-spin" />
            <Save v-else class="w-4 h-4 mr-2" />
            {{ isCreateMode ? 'Create' : 'Save' }}
          </Button>
        </div>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>

<style>
/* Prose styles for markdown preview */
.prose-invert h1, .prose-invert h2, .prose-invert h3 {
  color: #f4f4f5;
  margin-top: 1em;
  margin-bottom: 0.5em;
}

.prose-invert p {
  color: #a1a1aa;
  margin-bottom: 0.75em;
}

.prose-invert code {
  background: #27272a;
  padding: 0.2em 0.4em;
  border-radius: 4px;
  font-size: 0.875em;
}

.prose-invert pre {
  background: #27272a;
  padding: 1em;
  border-radius: 6px;
  overflow-x: auto;
}

.prose-invert ul, .prose-invert ol {
  padding-left: 1.5em;
  margin-bottom: 0.75em;
}

.prose-invert li {
  color: #a1a1aa;
  margin-bottom: 0.25em;
}

.prose-invert a {
  color: #818cf8;
  text-decoration: underline;
}
</style>
```

**Step 3: Commit**

```bash
git add packages/ui/src/client/components/IssueModal.vue packages/ui/src/client/composables/useIssueModal.ts
git commit -m "feat(ui): add IssueModal with markdown preview, type/priority selects, fibonacci estimates"
```

---

## Task 19: BacklogView

**Files:**
- Modify: `packages/ui/src/client/views/BacklogView.vue`

Lista de issues sin sprint asignado. Ordenar por prioridad. Checkbox para seleccion multiple. Accion bulk "Asignar a Sprint".

**Step 1: Implementar BacklogView.vue**

`packages/ui/src/client/views/BacklogView.vue`:

```vue
<script setup lang="ts">
import { ref, computed } from 'vue'
import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query'
import type { Issue, Sprint } from '../lib/types'
import { Button } from '../components/ui/button'
import { Checkbox } from '../components/ui/checkbox'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '../components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '../components/ui/table'
import { Badge } from '../components/ui/badge'
import { useIssueModal } from '../composables/useIssueModal'
import { useToast } from '../composables/useToast'
import {
  Loader2,
  AlertCircle,
  RefreshCw,
  Plus,
  ArrowUpDown,
  Layers,
  Bug,
  Bookmark,
  CheckSquare,
  AlertTriangle,
  ArrowUp,
  Minus,
  ArrowDown
} from 'lucide-vue-next'
import { cn } from '../lib/utils'

const API_BASE = import.meta.env.DEV ? 'http://localhost:3456/api' : '/api'

const queryClient = useQueryClient()
const { toast } = useToast()
const { openCreate, openEdit } = useIssueModal()

// Fetch issues from API
const { data: allIssues, isLoading, error, refetch } = useQuery({
  queryKey: ['issues'],
  queryFn: async (): Promise<Issue[]> => {
    const response = await fetch(`${API_BASE}/issues`)
    if (!response.ok) throw new Error('Failed to fetch issues')
    return response.json()
  }
})

// Fetch sprints for bulk assign
const { data: sprints } = useQuery({
  queryKey: ['sprints'],
  queryFn: async (): Promise<Sprint[]> => {
    const response = await fetch(`${API_BASE}/sprints`)
    if (!response.ok) throw new Error('Failed to fetch sprints')
    return response.json()
  }
})

// Filter backlog issues (no sprint assigned)
const backlogIssues = computed(() => {
  if (!allIssues.value) return []
  return allIssues.value.filter(issue => !issue.sprint)
})

// Sort state
type SortField = 'priority' | 'type' | 'title' | 'storyPoints'
type SortDirection = 'asc' | 'desc'

const sortField = ref<SortField>('priority')
const sortDirection = ref<SortDirection>('desc')

// Priority order for sorting
const priorityOrder: Record<string, number> = {
  critical: 4,
  high: 3,
  medium: 2,
  low: 1
}

// Sorted issues
const sortedIssues = computed(() => {
  const issues = [...backlogIssues.value]

  issues.sort((a, b) => {
    let comparison = 0

    switch (sortField.value) {
      case 'priority':
        comparison = (priorityOrder[a.priority || 'medium'] || 0) - (priorityOrder[b.priority || 'medium'] || 0)
        break
      case 'type':
        comparison = (a.type || '').localeCompare(b.type || '')
        break
      case 'title':
        comparison = a.title.localeCompare(b.title)
        break
      case 'storyPoints':
        comparison = (a.storyPoints || 0) - (b.storyPoints || 0)
        break
    }

    return sortDirection.value === 'desc' ? -comparison : comparison
  })

  return issues
})

// Selection state
const selectedIssues = ref<Set<string>>(new Set())
const selectedSprint = ref<string>('')

// Toggle selection
function toggleSelect(issueKey: string) {
  if (selectedIssues.value.has(issueKey)) {
    selectedIssues.value.delete(issueKey)
  } else {
    selectedIssues.value.add(issueKey)
  }
  selectedIssues.value = new Set(selectedIssues.value) // Trigger reactivity
}

// Select all
function toggleSelectAll() {
  if (selectedIssues.value.size === sortedIssues.value.length) {
    selectedIssues.value = new Set()
  } else {
    selectedIssues.value = new Set(sortedIssues.value.map(i => i.key))
  }
}

// Check if all selected
const allSelected = computed(() =>
  sortedIssues.value.length > 0 && selectedIssues.value.size === sortedIssues.value.length
)

// Toggle sort
function toggleSort(field: SortField) {
  if (sortField.value === field) {
    sortDirection.value = sortDirection.value === 'asc' ? 'desc' : 'asc'
  } else {
    sortField.value = field
    sortDirection.value = 'desc'
  }
}

// Bulk assign mutation
const bulkAssignMutation = useMutation({
  mutationFn: async ({ issueKeys, sprint }: { issueKeys: string[]; sprint: string }) => {
    const promises = issueKeys.map(key =>
      fetch(`${API_BASE}/issues/${key}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sprint })
      })
    )
    const results = await Promise.all(promises)
    if (results.some(r => !r.ok)) {
      throw new Error('Some issues failed to update')
    }
    return results
  },
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['issues'] })
    toast({
      title: 'Issues assigned',
      description: `${selectedIssues.value.size} issues assigned to sprint.`
    })
    selectedIssues.value = new Set()
    selectedSprint.value = ''
  },
  onError: () => {
    toast({
      title: 'Error',
      description: 'Failed to assign some issues. Please try again.',
      variant: 'destructive'
    })
  }
})

// Handle bulk assign
function handleBulkAssign() {
  if (selectedIssues.value.size === 0 || !selectedSprint.value) return

  bulkAssignMutation.mutate({
    issueKeys: Array.from(selectedIssues.value),
    sprint: selectedSprint.value
  })
}

// Type icons
const typeIcons: Record<string, { icon: typeof Bug; color: string }> = {
  story: { icon: Bookmark, color: 'text-green-400' },
  bug: { icon: Bug, color: 'text-red-400' },
  task: { icon: CheckSquare, color: 'text-blue-400' },
  epic: { icon: Layers, color: 'text-purple-400' }
}

// Priority icons
const priorityIcons: Record<string, { icon: typeof AlertTriangle; color: string }> = {
  critical: { icon: AlertTriangle, color: 'text-red-500' },
  high: { icon: ArrowUp, color: 'text-orange-400' },
  medium: { icon: Minus, color: 'text-yellow-400' },
  low: { icon: ArrowDown, color: 'text-green-400' }
}
</script>

<template>
  <div class="h-full flex flex-col">
    <!-- Header -->
    <div class="flex items-center justify-between px-6 py-4 border-b border-zinc-800">
      <div>
        <h1 class="text-xl font-semibold text-zinc-100">Backlog</h1>
        <p class="text-sm text-zinc-500 mt-0.5">
          {{ sortedIssues.length }} issues without a sprint
        </p>
      </div>

      <div class="flex items-center gap-3">
        <Button
          variant="outline"
          size="sm"
          @click="() => refetch()"
          :disabled="isLoading"
        >
          <RefreshCw :class="cn('w-4 h-4 mr-2', isLoading && 'animate-spin')" />
          Refresh
        </Button>

        <Button
          size="sm"
          @click="openCreate({ status: 'backlog' })"
        >
          <Plus class="w-4 h-4 mr-2" />
          New Issue
        </Button>
      </div>
    </div>

    <!-- Bulk Actions Bar -->
    <div
      v-if="selectedIssues.size > 0"
      class="flex items-center gap-4 px-6 py-3 bg-indigo-950/50 border-b border-indigo-900/50"
    >
      <span class="text-sm text-indigo-300">
        {{ selectedIssues.size }} issue{{ selectedIssues.size !== 1 ? 's' : '' }} selected
      </span>

      <div class="flex items-center gap-2">
        <Select v-model="selectedSprint">
          <SelectTrigger class="w-48 bg-zinc-800 border-zinc-700 text-zinc-100">
            <SelectValue placeholder="Select sprint" />
          </SelectTrigger>
          <SelectContent class="bg-zinc-800 border-zinc-700">
            <SelectItem
              v-for="sprint in sprints"
              :key="sprint.id || sprint.name"
              :value="sprint.name"
              class="text-zinc-100"
            >
              {{ sprint.name }}
            </SelectItem>
          </SelectContent>
        </Select>

        <Button
          size="sm"
          @click="handleBulkAssign"
          :disabled="!selectedSprint || bulkAssignMutation.isPending.value"
        >
          <Loader2 v-if="bulkAssignMutation.isPending.value" class="w-4 h-4 mr-2 animate-spin" />
          Assign to Sprint
        </Button>
      </div>

      <Button
        variant="ghost"
        size="sm"
        @click="selectedIssues = new Set()"
        class="text-zinc-400"
      >
        Clear selection
      </Button>
    </div>

    <!-- Loading State -->
    <div
      v-if="isLoading"
      class="flex-1 flex items-center justify-center"
    >
      <div class="flex flex-col items-center gap-3 text-zinc-500">
        <Loader2 class="w-8 h-8 animate-spin" />
        <span>Loading backlog...</span>
      </div>
    </div>

    <!-- Error State -->
    <div
      v-else-if="error"
      class="flex-1 flex items-center justify-center"
    >
      <div class="flex flex-col items-center gap-3 text-red-400">
        <AlertCircle class="w-8 h-8" />
        <span>Failed to load backlog</span>
        <Button
          variant="outline"
          @click="() => refetch()"
        >
          Try Again
        </Button>
      </div>
    </div>

    <!-- Empty State -->
    <div
      v-else-if="sortedIssues.length === 0"
      class="flex-1 flex items-center justify-center"
    >
      <div class="flex flex-col items-center gap-3 text-zinc-500">
        <Layers class="w-12 h-12" />
        <span class="text-lg">Backlog is empty</span>
        <p class="text-sm text-zinc-600">All issues have been assigned to sprints</p>
        <Button
          variant="outline"
          @click="openCreate({ status: 'backlog' })"
        >
          <Plus class="w-4 h-4 mr-2" />
          Create first issue
        </Button>
      </div>
    </div>

    <!-- Issues Table -->
    <div
      v-else
      class="flex-1 overflow-auto"
    >
      <Table>
        <TableHeader class="sticky top-0 bg-zinc-900 z-10">
          <TableRow class="border-zinc-800 hover:bg-transparent">
            <TableHead class="w-12">
              <Checkbox
                :checked="allSelected"
                @update:checked="toggleSelectAll"
              />
            </TableHead>
            <TableHead class="w-24">Key</TableHead>
            <TableHead
              class="cursor-pointer select-none"
              @click="toggleSort('type')"
            >
              <div class="flex items-center gap-1">
                Type
                <ArrowUpDown class="w-3 h-3" />
              </div>
            </TableHead>
            <TableHead
              class="cursor-pointer select-none"
              @click="toggleSort('title')"
            >
              <div class="flex items-center gap-1">
                Title
                <ArrowUpDown class="w-3 h-3" />
              </div>
            </TableHead>
            <TableHead
              class="cursor-pointer select-none"
              @click="toggleSort('priority')"
            >
              <div class="flex items-center gap-1">
                Priority
                <ArrowUpDown class="w-3 h-3" />
              </div>
            </TableHead>
            <TableHead
              class="cursor-pointer select-none w-20"
              @click="toggleSort('storyPoints')"
            >
              <div class="flex items-center gap-1">
                Points
                <ArrowUpDown class="w-3 h-3" />
              </div>
            </TableHead>
            <TableHead>Labels</TableHead>
            <TableHead>Assignee</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow
            v-for="issue in sortedIssues"
            :key="issue.key"
            class="border-zinc-800 cursor-pointer hover:bg-zinc-800/50"
            @click="openEdit(issue)"
          >
            <TableCell @click.stop>
              <Checkbox
                :checked="selectedIssues.has(issue.key)"
                @update:checked="toggleSelect(issue.key)"
              />
            </TableCell>
            <TableCell class="font-mono text-sm text-zinc-400">
              {{ issue.key }}
            </TableCell>
            <TableCell>
              <component
                :is="typeIcons[issue.type || 'task']?.icon || CheckSquare"
                :class="cn('w-4 h-4', typeIcons[issue.type || 'task']?.color || 'text-zinc-400')"
              />
            </TableCell>
            <TableCell class="max-w-md">
              <span class="text-zinc-100 truncate block">{{ issue.title }}</span>
            </TableCell>
            <TableCell>
              <div class="flex items-center gap-1.5">
                <component
                  :is="priorityIcons[issue.priority || 'medium']?.icon || Minus"
                  :class="cn('w-4 h-4', priorityIcons[issue.priority || 'medium']?.color || 'text-zinc-400')"
                />
                <span class="text-xs text-zinc-500 capitalize">{{ issue.priority || 'medium' }}</span>
              </div>
            </TableCell>
            <TableCell>
              <Badge
                v-if="issue.storyPoints !== undefined"
                variant="secondary"
                class="font-mono"
              >
                {{ issue.storyPoints }}
              </Badge>
              <span v-else class="text-zinc-600">-</span>
            </TableCell>
            <TableCell>
              <div class="flex gap-1 flex-wrap max-w-[150px]">
                <Badge
                  v-for="label in (issue.labels || []).slice(0, 2)"
                  :key="label"
                  variant="outline"
                  class="text-xs"
                >
                  {{ label }}
                </Badge>
                <span
                  v-if="(issue.labels?.length || 0) > 2"
                  class="text-xs text-zinc-500"
                >
                  +{{ issue.labels!.length - 2 }}
                </span>
              </div>
            </TableCell>
            <TableCell>
              <span class="text-zinc-400">{{ issue.assignee || '-' }}</span>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>
  </div>
</template>
```

**Step 2: Commit**

```bash
git add packages/ui/src/client/views/BacklogView.vue
git commit -m "feat(ui): add BacklogView with sortable table, multi-select, and bulk sprint assignment"
```

---

## Task 20: SprintsView

**Files:**
- Modify: `packages/ui/src/client/views/SprintsView.vue`
- Create: `packages/ui/src/client/components/SprintCard.vue`
- Create: `packages/ui/src/client/components/CreateSprintModal.vue`

Lista de sprints con cards. Cada card muestra: nombre, fechas, goal, progreso (issues done/total, points done/total). Modal para crear nuevo sprint.

**Step 1: Crear SprintCard.vue**

`packages/ui/src/client/components/SprintCard.vue`:

```vue
<script setup lang="ts">
import { computed } from 'vue'
import type { Sprint, Issue } from '../lib/types'
import { Badge } from './ui/badge'
import { Progress } from './ui/progress'
import {
  Calendar,
  Target,
  CheckCircle2,
  Circle,
  Zap,
  Clock,
  Play,
  Pause
} from 'lucide-vue-next'
import { cn } from '../lib/utils'

interface Props {
  sprint: Sprint
  issues: Issue[]
}

const props = defineProps<Props>()

const emit = defineEmits<{
  click: []
}>()

// Calculate sprint metrics
const metrics = computed(() => {
  const sprintIssues = props.issues.filter(i => i.sprint === props.sprint.name)
  const doneIssues = sprintIssues.filter(i => i.status === 'done')

  const totalIssues = sprintIssues.length
  const completedIssues = doneIssues.length

  const totalPoints = sprintIssues.reduce((sum, i) => sum + (i.storyPoints || 0), 0)
  const completedPoints = doneIssues.reduce((sum, i) => sum + (i.storyPoints || 0), 0)

  const issueProgress = totalIssues > 0 ? (completedIssues / totalIssues) * 100 : 0
  const pointsProgress = totalPoints > 0 ? (completedPoints / totalPoints) * 100 : 0

  return {
    totalIssues,
    completedIssues,
    totalPoints,
    completedPoints,
    issueProgress,
    pointsProgress
  }
})

// Format date
function formatDate(dateString?: string): string {
  if (!dateString) return 'TBD'
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

// Sprint status
const sprintStatus = computed(() => {
  const now = new Date()
  const start = props.sprint.startDate ? new Date(props.sprint.startDate) : null
  const end = props.sprint.endDate ? new Date(props.sprint.endDate) : null

  if (!start || !end) return 'planning'
  if (now < start) return 'planned'
  if (now > end) return 'completed'
  return 'active'
})

// Status config
const statusConfig = computed(() => {
  switch (sprintStatus.value) {
    case 'active':
      return {
        label: 'Active',
        icon: Play,
        color: 'text-green-400',
        bgColor: 'bg-green-500/10',
        borderColor: 'border-green-500/30'
      }
    case 'completed':
      return {
        label: 'Completed',
        icon: CheckCircle2,
        color: 'text-blue-400',
        bgColor: 'bg-blue-500/10',
        borderColor: 'border-blue-500/30'
      }
    case 'planned':
      return {
        label: 'Planned',
        icon: Clock,
        color: 'text-amber-400',
        bgColor: 'bg-amber-500/10',
        borderColor: 'border-amber-500/30'
      }
    default:
      return {
        label: 'Planning',
        icon: Circle,
        color: 'text-zinc-400',
        bgColor: 'bg-zinc-500/10',
        borderColor: 'border-zinc-500/30'
      }
  }
})

// Days remaining
const daysRemaining = computed(() => {
  if (!props.sprint.endDate || sprintStatus.value !== 'active') return null
  const now = new Date()
  const end = new Date(props.sprint.endDate)
  const diff = Math.ceil((end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
  return diff
})
</script>

<template>
  <div
    @click="emit('click')"
    :class="cn(
      'group relative p-5 rounded-xl border-2 bg-zinc-900/80 backdrop-blur cursor-pointer transition-all duration-200',
      'hover:shadow-lg hover:shadow-black/20 hover:-translate-y-0.5',
      statusConfig.borderColor
    )"
  >
    <!-- Status Badge -->
    <div class="absolute top-4 right-4">
      <Badge
        :class="cn(
          'gap-1.5 px-2.5 py-1',
          statusConfig.bgColor,
          statusConfig.color,
          'border-0'
        )"
      >
        <component :is="statusConfig.icon" class="w-3.5 h-3.5" />
        {{ statusConfig.label }}
      </Badge>
    </div>

    <!-- Sprint Name -->
    <h3 class="text-lg font-semibold text-zinc-100 pr-24 mb-2">
      {{ sprint.name }}
    </h3>

    <!-- Dates -->
    <div class="flex items-center gap-4 text-sm text-zinc-400 mb-3">
      <div class="flex items-center gap-1.5">
        <Calendar class="w-4 h-4" />
        <span>{{ formatDate(sprint.startDate) }} - {{ formatDate(sprint.endDate) }}</span>
      </div>
      <div
        v-if="daysRemaining !== null"
        :class="cn(
          'flex items-center gap-1.5',
          daysRemaining <= 2 ? 'text-red-400' : daysRemaining <= 5 ? 'text-amber-400' : 'text-zinc-400'
        )"
      >
        <Clock class="w-4 h-4" />
        <span>{{ daysRemaining }} day{{ daysRemaining !== 1 ? 's' : '' }} left</span>
      </div>
    </div>

    <!-- Goal -->
    <div
      v-if="sprint.goal"
      class="flex items-start gap-2 mb-4 p-3 rounded-lg bg-zinc-800/50"
    >
      <Target class="w-4 h-4 text-indigo-400 mt-0.5 shrink-0" />
      <p class="text-sm text-zinc-300 line-clamp-2">{{ sprint.goal }}</p>
    </div>

    <!-- Progress Section -->
    <div class="space-y-4">
      <!-- Issues Progress -->
      <div class="space-y-2">
        <div class="flex items-center justify-between text-sm">
          <div class="flex items-center gap-2 text-zinc-400">
            <CheckCircle2 class="w-4 h-4" />
            <span>Issues</span>
          </div>
          <span class="text-zinc-300 font-medium">
            {{ metrics.completedIssues }}/{{ metrics.totalIssues }}
          </span>
        </div>
        <Progress
          :model-value="metrics.issueProgress"
          class="h-2 bg-zinc-800"
        />
      </div>

      <!-- Story Points Progress -->
      <div class="space-y-2">
        <div class="flex items-center justify-between text-sm">
          <div class="flex items-center gap-2 text-zinc-400">
            <Zap class="w-4 h-4" />
            <span>Story Points</span>
          </div>
          <span class="text-zinc-300 font-medium">
            {{ metrics.completedPoints }}/{{ metrics.totalPoints }}
          </span>
        </div>
        <Progress
          :model-value="metrics.pointsProgress"
          class="h-2 bg-zinc-800"
        />
      </div>
    </div>

    <!-- Hover Effect -->
    <div
      class="absolute inset-0 rounded-xl bg-gradient-to-t from-indigo-600/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
    />
  </div>
</template>

<style scoped>
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
```

**Step 2: Crear CreateSprintModal.vue**

`packages/ui/src/client/components/CreateSprintModal.vue`:

```vue
<script setup lang="ts">
import { ref, watch } from 'vue'
import { useMutation, useQueryClient } from '@tanstack/vue-query'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from './ui/dialog'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { Textarea } from './ui/textarea'
import { useToast } from '../composables/useToast'
import { Calendar, Target, Save, Loader2 } from 'lucide-vue-next'

const API_BASE = import.meta.env.DEV ? 'http://localhost:3456/api' : '/api'

interface Props {
  open: boolean
}

const props = defineProps<Props>()

const emit = defineEmits<{
  'update:open': [value: boolean]
}>()

const queryClient = useQueryClient()
const { toast } = useToast()

// Form state
const formData = ref({
  name: '',
  goal: '',
  startDate: '',
  endDate: ''
})

// Reset form when modal opens
watch(() => props.open, (open) => {
  if (open) {
    // Generate default sprint name
    const now = new Date()
    const weekNum = Math.ceil((now.getDate() - now.getDay() + 1) / 7)
    formData.value = {
      name: `Sprint ${now.getFullYear()}-W${weekNum}`,
      goal: '',
      startDate: formatDateForInput(now),
      endDate: formatDateForInput(addDays(now, 14))
    }
  }
})

// Helper functions
function formatDateForInput(date: Date): string {
  return date.toISOString().split('T')[0]
}

function addDays(date: Date, days: number): Date {
  const result = new Date(date)
  result.setDate(result.getDate() + days)
  return result
}

// Create sprint mutation
const createMutation = useMutation({
  mutationFn: async (data: typeof formData.value) => {
    const response = await fetch(`${API_BASE}/sprints`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })
    if (!response.ok) throw new Error('Failed to create sprint')
    return response.json()
  },
  onSuccess: (newSprint) => {
    queryClient.invalidateQueries({ queryKey: ['sprints'] })
    toast({
      title: 'Sprint created',
      description: `${newSprint.name} has been created successfully.`
    })
    emit('update:open', false)
  },
  onError: () => {
    toast({
      title: 'Error',
      description: 'Failed to create sprint. Please try again.',
      variant: 'destructive'
    })
  }
})

// Handle submit
function handleSubmit() {
  if (!formData.value.name.trim()) {
    toast({
      title: 'Validation error',
      description: 'Sprint name is required.',
      variant: 'destructive'
    })
    return
  }

  createMutation.mutate(formData.value)
}

// Close modal
function handleClose() {
  emit('update:open', false)
}
</script>

<template>
  <Dialog :open="open" @update:open="emit('update:open', $event)">
    <DialogContent class="max-w-lg bg-zinc-900 border-zinc-800">
      <DialogHeader>
        <DialogTitle class="text-zinc-100">Create New Sprint</DialogTitle>
        <DialogDescription class="text-zinc-500">
          Set up a new sprint with dates and goals.
        </DialogDescription>
      </DialogHeader>

      <form @submit.prevent="handleSubmit" class="space-y-5 py-4">
        <!-- Sprint Name -->
        <div class="space-y-2">
          <Label for="name" class="text-zinc-300">Sprint Name *</Label>
          <Input
            id="name"
            v-model="formData.name"
            placeholder="Sprint 2024-W1"
            class="bg-zinc-800 border-zinc-700 text-zinc-100 placeholder:text-zinc-500"
          />
        </div>

        <!-- Sprint Goal -->
        <div class="space-y-2">
          <Label for="goal" class="text-zinc-300">
            <div class="flex items-center gap-2">
              <Target class="w-4 h-4 text-indigo-400" />
              Sprint Goal
            </div>
          </Label>
          <Textarea
            id="goal"
            v-model="formData.goal"
            placeholder="What do we want to achieve in this sprint?"
            class="min-h-[80px] bg-zinc-800 border-zinc-700 text-zinc-100 placeholder:text-zinc-500"
          />
        </div>

        <!-- Dates Row -->
        <div class="grid grid-cols-2 gap-4">
          <!-- Start Date -->
          <div class="space-y-2">
            <Label for="startDate" class="text-zinc-300">
              <div class="flex items-center gap-2">
                <Calendar class="w-4 h-4 text-green-400" />
                Start Date
              </div>
            </Label>
            <Input
              id="startDate"
              type="date"
              v-model="formData.startDate"
              class="bg-zinc-800 border-zinc-700 text-zinc-100"
            />
          </div>

          <!-- End Date -->
          <div class="space-y-2">
            <Label for="endDate" class="text-zinc-300">
              <div class="flex items-center gap-2">
                <Calendar class="w-4 h-4 text-red-400" />
                End Date
              </div>
            </Label>
            <Input
              id="endDate"
              type="date"
              v-model="formData.endDate"
              class="bg-zinc-800 border-zinc-700 text-zinc-100"
            />
          </div>
        </div>

        <!-- Duration Info -->
        <div
          v-if="formData.startDate && formData.endDate"
          class="text-sm text-zinc-500 text-center"
        >
          {{
            Math.ceil(
              (new Date(formData.endDate).getTime() - new Date(formData.startDate).getTime()) /
                (1000 * 60 * 60 * 24)
            )
          }} days duration
        </div>
      </form>

      <DialogFooter class="flex gap-2">
        <Button
          type="button"
          variant="ghost"
          @click="handleClose"
          :disabled="createMutation.isPending.value"
        >
          Cancel
        </Button>
        <Button
          type="button"
          @click="handleSubmit"
          :disabled="createMutation.isPending.value"
        >
          <Loader2 v-if="createMutation.isPending.value" class="w-4 h-4 mr-2 animate-spin" />
          <Save v-else class="w-4 h-4 mr-2" />
          Create Sprint
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
```

**Step 3: Implementar SprintsView.vue**

`packages/ui/src/client/views/SprintsView.vue`:

```vue
<script setup lang="ts">
import { ref, computed } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import type { Sprint, Issue } from '../lib/types'
import SprintCard from '../components/SprintCard.vue'
import CreateSprintModal from '../components/CreateSprintModal.vue'
import { Button } from '../components/ui/button'
import {
  Loader2,
  AlertCircle,
  RefreshCw,
  Plus,
  LayoutGrid,
  List,
  Calendar
} from 'lucide-vue-next'
import { cn } from '../lib/utils'

const API_BASE = import.meta.env.DEV ? 'http://localhost:3456/api' : '/api'

// Fetch sprints
const { data: sprints, isLoading: sprintsLoading, error: sprintsError, refetch: refetchSprints } = useQuery({
  queryKey: ['sprints'],
  queryFn: async (): Promise<Sprint[]> => {
    const response = await fetch(`${API_BASE}/sprints`)
    if (!response.ok) throw new Error('Failed to fetch sprints')
    return response.json()
  }
})

// Fetch issues for progress calculation
const { data: issues } = useQuery({
  queryKey: ['issues'],
  queryFn: async (): Promise<Issue[]> => {
    const response = await fetch(`${API_BASE}/issues`)
    if (!response.ok) throw new Error('Failed to fetch issues')
    return response.json()
  }
})

// Modal state
const showCreateModal = ref(false)

// View mode
const viewMode = ref<'grid' | 'list'>('grid')

// Sorted sprints (active first, then by start date)
const sortedSprints = computed(() => {
  if (!sprints.value) return []

  const now = new Date()

  return [...sprints.value].sort((a, b) => {
    // First, sort by status (active > planned > completed > planning)
    const getStatusPriority = (sprint: Sprint): number => {
      const start = sprint.startDate ? new Date(sprint.startDate) : null
      const end = sprint.endDate ? new Date(sprint.endDate) : null

      if (!start || !end) return 0 // planning
      if (now >= start && now <= end) return 3 // active
      if (now < start) return 2 // planned
      return 1 // completed
    }

    const priorityDiff = getStatusPriority(b) - getStatusPriority(a)
    if (priorityDiff !== 0) return priorityDiff

    // Then sort by start date (newest first for completed, nearest first for planned)
    const startA = a.startDate ? new Date(a.startDate).getTime() : 0
    const startB = b.startDate ? new Date(b.startDate).getTime() : 0

    return startB - startA
  })
})

// Handle sprint click
function handleSprintClick(sprint: Sprint) {
  // TODO: Navigate to sprint detail or open modal
  console.log('Sprint clicked:', sprint.name)
}
</script>

<template>
  <div class="h-full flex flex-col">
    <!-- Header -->
    <div class="flex items-center justify-between px-6 py-4 border-b border-zinc-800">
      <div>
        <h1 class="text-xl font-semibold text-zinc-100">Sprints</h1>
        <p class="text-sm text-zinc-500 mt-0.5">
          Manage your sprint cycles and track progress
        </p>
      </div>

      <div class="flex items-center gap-3">
        <!-- View Toggle -->
        <div class="flex rounded-md border border-zinc-700 overflow-hidden">
          <button
            @click="viewMode = 'grid'"
            :class="cn(
              'p-2 transition-colors',
              viewMode === 'grid' ? 'bg-zinc-700 text-zinc-100' : 'bg-zinc-800 text-zinc-400 hover:text-zinc-200'
            )"
          >
            <LayoutGrid class="w-4 h-4" />
          </button>
          <button
            @click="viewMode = 'list'"
            :class="cn(
              'p-2 transition-colors',
              viewMode === 'list' ? 'bg-zinc-700 text-zinc-100' : 'bg-zinc-800 text-zinc-400 hover:text-zinc-200'
            )"
          >
            <List class="w-4 h-4" />
          </button>
        </div>

        <Button
          variant="outline"
          size="sm"
          @click="() => refetchSprints()"
          :disabled="sprintsLoading"
        >
          <RefreshCw :class="cn('w-4 h-4 mr-2', sprintsLoading && 'animate-spin')" />
          Refresh
        </Button>

        <Button
          size="sm"
          @click="showCreateModal = true"
        >
          <Plus class="w-4 h-4 mr-2" />
          New Sprint
        </Button>
      </div>
    </div>

    <!-- Loading State -->
    <div
      v-if="sprintsLoading"
      class="flex-1 flex items-center justify-center"
    >
      <div class="flex flex-col items-center gap-3 text-zinc-500">
        <Loader2 class="w-8 h-8 animate-spin" />
        <span>Loading sprints...</span>
      </div>
    </div>

    <!-- Error State -->
    <div
      v-else-if="sprintsError"
      class="flex-1 flex items-center justify-center"
    >
      <div class="flex flex-col items-center gap-3 text-red-400">
        <AlertCircle class="w-8 h-8" />
        <span>Failed to load sprints</span>
        <Button
          variant="outline"
          @click="() => refetchSprints()"
        >
          Try Again
        </Button>
      </div>
    </div>

    <!-- Empty State -->
    <div
      v-else-if="sortedSprints.length === 0"
      class="flex-1 flex items-center justify-center"
    >
      <div class="flex flex-col items-center gap-4 text-zinc-500">
        <Calendar class="w-16 h-16" />
        <div class="text-center">
          <span class="text-lg block">No sprints yet</span>
          <p class="text-sm text-zinc-600 mt-1">Create your first sprint to start organizing work</p>
        </div>
        <Button @click="showCreateModal = true">
          <Plus class="w-4 h-4 mr-2" />
          Create first sprint
        </Button>
      </div>
    </div>

    <!-- Sprints Grid -->
    <div
      v-else
      class="flex-1 overflow-auto p-6"
    >
      <div
        :class="cn(
          viewMode === 'grid'
            ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'
            : 'flex flex-col gap-3 max-w-3xl mx-auto'
        )"
      >
        <SprintCard
          v-for="sprint in sortedSprints"
          :key="sprint.id || sprint.name"
          :sprint="sprint"
          :issues="issues || []"
          @click="handleSprintClick(sprint)"
        />
      </div>
    </div>

    <!-- Create Sprint Modal -->
    <CreateSprintModal
      v-model:open="showCreateModal"
    />
  </div>
</template>
```

**Step 4: Commit**

```bash
git add packages/ui/src/client/views/SprintsView.vue packages/ui/src/client/components/SprintCard.vue packages/ui/src/client/components/CreateSprintModal.vue
git commit -m "feat(ui): add SprintsView with cards showing progress, dates, and create modal"
```

---

## Task 21: Tema oscuro

**Files:**
- Modify: `packages/ui/src/client/components/Sidebar.vue` (toggle ya existe)
- Create: `packages/ui/src/client/composables/useTheme.ts`

Usar @vueuse/core useDark(). Persistir preferencia en localStorage. CSS variables en globals.css para colores.

**Step 1: Crear useTheme.ts**

`packages/ui/src/client/composables/useTheme.ts`:

```typescript
import { useDark, useToggle, useLocalStorage } from '@vueuse/core'
import { computed, watch } from 'vue'

export type Theme = 'light' | 'dark' | 'system'

export function useTheme() {
  // Store user preference
  const themePreference = useLocalStorage<Theme>('scrum-claude-theme', 'system')

  // useDark handles the actual dark mode toggle
  const isDark = useDark({
    selector: 'html',
    attribute: 'class',
    valueDark: 'dark',
    valueLight: 'light',
    storageKey: null, // We manage storage ourselves
    initialValue: themePreference.value === 'system' ? undefined : themePreference.value === 'dark'
  })

  const toggleDark = useToggle(isDark)

  // Sync theme preference with isDark
  watch(themePreference, (newTheme) => {
    if (newTheme === 'system') {
      // Let the system preference take over
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
      isDark.value = prefersDark
    } else {
      isDark.value = newTheme === 'dark'
    }
  }, { immediate: true })

  // Listen for system preference changes when in system mode
  if (typeof window !== 'undefined') {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    mediaQuery.addEventListener('change', (e) => {
      if (themePreference.value === 'system') {
        isDark.value = e.matches
      }
    })
  }

  // Set theme preference
  function setTheme(theme: Theme) {
    themePreference.value = theme
  }

  // Cycle through themes
  function cycleTheme() {
    const themes: Theme[] = ['light', 'dark', 'system']
    const currentIndex = themes.indexOf(themePreference.value)
    const nextIndex = (currentIndex + 1) % themes.length
    setTheme(themes[nextIndex])
  }

  // Current theme display name
  const currentThemeName = computed(() => {
    switch (themePreference.value) {
      case 'light':
        return 'Light'
      case 'dark':
        return 'Dark'
      case 'system':
        return `System (${isDark.value ? 'Dark' : 'Light'})`
    }
  })

  return {
    isDark,
    toggleDark,
    themePreference,
    setTheme,
    cycleTheme,
    currentThemeName
  }
}
```

**Step 2: Actualizar globals.css con CSS variables**

Añadir al final de `packages/ui/src/client/styles/globals.css`:

```css
/* Theme CSS Variables */
:root {
  /* Background colors */
  --bg-primary: #ffffff;
  --bg-secondary: #f4f4f5;
  --bg-tertiary: #e4e4e7;
  --bg-elevated: #ffffff;
  --bg-overlay: rgba(0, 0, 0, 0.5);

  /* Text colors */
  --text-primary: #18181b;
  --text-secondary: #52525b;
  --text-tertiary: #71717a;
  --text-muted: #a1a1aa;
  --text-inverted: #ffffff;

  /* Border colors */
  --border-default: #e4e4e7;
  --border-strong: #d4d4d8;
  --border-focus: #6366f1;

  /* Brand colors */
  --brand-primary: #6366f1;
  --brand-primary-hover: #4f46e5;
  --brand-secondary: #8b5cf6;

  /* Status colors */
  --status-success: #22c55e;
  --status-warning: #f59e0b;
  --status-error: #ef4444;
  --status-info: #3b82f6;

  /* Shadows */
  --shadow-sm: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
  --shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1);
  --shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1);
}

.dark, html.dark {
  /* Background colors - dark mode */
  --bg-primary: #09090b;
  --bg-secondary: #18181b;
  --bg-tertiary: #27272a;
  --bg-elevated: #1f1f23;
  --bg-overlay: rgba(0, 0, 0, 0.7);

  /* Text colors - dark mode */
  --text-primary: #fafafa;
  --text-secondary: #a1a1aa;
  --text-tertiary: #71717a;
  --text-muted: #52525b;
  --text-inverted: #18181b;

  /* Border colors - dark mode */
  --border-default: #27272a;
  --border-strong: #3f3f46;
  --border-focus: #818cf8;

  /* Brand colors - dark mode (slightly brighter for visibility) */
  --brand-primary: #818cf8;
  --brand-primary-hover: #6366f1;
  --brand-secondary: #a78bfa;

  /* Status colors - dark mode (slightly adjusted) */
  --status-success: #4ade80;
  --status-warning: #fbbf24;
  --status-error: #f87171;
  --status-info: #60a5fa;

  /* Shadows - dark mode */
  --shadow-sm: 0 1px 2px 0 rgba(0, 0, 0, 0.3);
  --shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.4), 0 2px 4px -2px rgba(0, 0, 0, 0.3);
  --shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.5), 0 4px 6px -4px rgba(0, 0, 0, 0.4);
}

/* Utility classes using CSS variables */
.bg-theme-primary { background-color: var(--bg-primary); }
.bg-theme-secondary { background-color: var(--bg-secondary); }
.bg-theme-tertiary { background-color: var(--bg-tertiary); }
.bg-theme-elevated { background-color: var(--bg-elevated); }

.text-theme-primary { color: var(--text-primary); }
.text-theme-secondary { color: var(--text-secondary); }
.text-theme-tertiary { color: var(--text-tertiary); }
.text-theme-muted { color: var(--text-muted); }

.border-theme-default { border-color: var(--border-default); }
.border-theme-strong { border-color: var(--border-strong); }

/* Smooth theme transition */
html {
  transition: background-color 0.2s ease, color 0.2s ease;
}

html * {
  transition: background-color 0.15s ease, border-color 0.15s ease;
}
```

**Step 3: Modificar Sidebar.vue para usar useTheme**

En `packages/ui/src/client/components/Sidebar.vue`, actualizar el script para usar el composable:

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import {
  LayoutDashboard,
  LayoutKanban,
  ListTodo,
  Calendar,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
  Moon,
  Sun,
  Monitor
} from 'lucide-vue-next'
import { cn } from '../lib/utils'
import { useTheme } from '../composables/useTheme'

interface Props {
  collapsed?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  collapsed: false
})

const emit = defineEmits<{
  'update:collapsed': [value: boolean]
}>()

const route = useRoute()
const { isDark, themePreference, cycleTheme, currentThemeName } = useTheme()

// Navigation items
const navItems = [
  { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/kanban', icon: LayoutKanban, label: 'Kanban Board' },
  { path: '/backlog', icon: ListTodo, label: 'Backlog' },
  { path: '/sprints', icon: Calendar, label: 'Sprints' },
  { path: '/reports', icon: BarChart3, label: 'Reports' }
]

// Check if route is active
function isActive(path: string): boolean {
  if (path === '/') {
    return route.path === '/'
  }
  return route.path.startsWith(path)
}

// Toggle sidebar
function toggleSidebar() {
  emit('update:collapsed', !props.collapsed)
}

// Theme icon based on preference
const themeIcon = computed(() => {
  switch (themePreference.value) {
    case 'light':
      return Sun
    case 'dark':
      return Moon
    case 'system':
      return Monitor
  }
})
</script>

<template>
  <aside
    :class="cn(
      'h-screen flex flex-col bg-zinc-900 border-r border-zinc-800 transition-all duration-300',
      collapsed ? 'w-16' : 'w-64'
    )"
  >
    <!-- Logo/Header -->
    <div class="h-14 flex items-center px-4 border-b border-zinc-800">
      <div class="flex items-center gap-3">
        <div class="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
          <LayoutKanban class="w-5 h-5 text-white" />
        </div>
        <span
          v-if="!collapsed"
          class="font-semibold text-zinc-100 whitespace-nowrap"
        >
          Scrum Claude
        </span>
      </div>
    </div>

    <!-- Navigation -->
    <nav class="flex-1 py-4 px-2 space-y-1">
      <RouterLink
        v-for="item in navItems"
        :key="item.path"
        :to="item.path"
        :class="cn(
          'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors',
          'hover:bg-zinc-800',
          isActive(item.path)
            ? 'bg-indigo-600/20 text-indigo-400'
            : 'text-zinc-400 hover:text-zinc-100'
        )"
      >
        <component :is="item.icon" class="w-5 h-5 shrink-0" />
        <span
          v-if="!collapsed"
          class="truncate"
        >
          {{ item.label }}
        </span>
      </RouterLink>
    </nav>

    <!-- Bottom Section -->
    <div class="p-2 border-t border-zinc-800 space-y-1">
      <!-- Theme Toggle -->
      <button
        @click="cycleTheme"
        :class="cn(
          'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors',
          'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800'
        )"
        :title="collapsed ? currentThemeName : undefined"
      >
        <component :is="themeIcon" class="w-5 h-5 shrink-0" />
        <span v-if="!collapsed" class="truncate">
          {{ currentThemeName }}
        </span>
      </button>

      <!-- Settings -->
      <RouterLink
        to="/settings"
        :class="cn(
          'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors',
          'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800',
          isActive('/settings') && 'bg-zinc-800 text-zinc-100'
        )"
      >
        <Settings class="w-5 h-5 shrink-0" />
        <span v-if="!collapsed" class="truncate">Settings</span>
      </RouterLink>

      <!-- Collapse Toggle -->
      <button
        @click="toggleSidebar"
        class="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors"
      >
        <component
          :is="collapsed ? ChevronRight : ChevronLeft"
          class="w-5 h-5 shrink-0"
        />
        <span v-if="!collapsed" class="truncate">Collapse</span>
      </button>
    </div>
  </aside>
</template>
```

**Step 4: Commit**

```bash
git add packages/ui/src/client/composables/useTheme.ts packages/ui/src/client/components/Sidebar.vue packages/ui/src/client/styles/globals.css
git commit -m "feat(ui): add dark/light theme toggle with system preference support"
```

---

## Task 22: Sistema de Toasts

**Files:**
- Create: `packages/ui/src/client/composables/useToast.ts`
- Modify: `packages/ui/src/client/App.vue` (añadir Toaster)

Integrar sonner para toasts. Mostrar notificaciones en: issue creado, issue movido, error de API, cambios externos detectados.

**Step 1: Instalar sonner**

```bash
cd packages/ui
npm install sonner
```

**Step 2: Crear useToast.ts**

`packages/ui/src/client/composables/useToast.ts`:

```typescript
import { toast as sonnerToast, type ExternalToast } from 'sonner'

export interface ToastOptions {
  title?: string
  description?: string
  variant?: 'default' | 'success' | 'error' | 'warning' | 'info' | 'destructive'
  duration?: number
  action?: {
    label: string
    onClick: () => void
  }
  cancel?: {
    label: string
    onClick?: () => void
  }
}

export function useToast() {
  function toast(options: ToastOptions | string) {
    // Handle simple string toast
    if (typeof options === 'string') {
      return sonnerToast(options)
    }

    const { title, description, variant = 'default', duration, action, cancel } = options

    // Build sonner options
    const sonnerOptions: ExternalToast = {
      description,
      duration: duration ?? 4000,
    }

    // Add action if provided
    if (action) {
      sonnerOptions.action = {
        label: action.label,
        onClick: action.onClick
      }
    }

    // Add cancel if provided
    if (cancel) {
      sonnerOptions.cancel = {
        label: cancel.label,
        onClick: cancel.onClick ?? (() => {})
      }
    }

    // Display toast based on variant
    const message = title || description || ''

    switch (variant) {
      case 'success':
        return sonnerToast.success(message, sonnerOptions)
      case 'error':
      case 'destructive':
        return sonnerToast.error(message, sonnerOptions)
      case 'warning':
        return sonnerToast.warning(message, sonnerOptions)
      case 'info':
        return sonnerToast.info(message, sonnerOptions)
      default:
        return sonnerToast(message, sonnerOptions)
    }
  }

  // Convenience methods
  function success(message: string, options?: Omit<ToastOptions, 'variant'>) {
    return toast({ ...options, title: message, variant: 'success' })
  }

  function error(message: string, options?: Omit<ToastOptions, 'variant'>) {
    return toast({ ...options, title: message, variant: 'error' })
  }

  function warning(message: string, options?: Omit<ToastOptions, 'variant'>) {
    return toast({ ...options, title: message, variant: 'warning' })
  }

  function info(message: string, options?: Omit<ToastOptions, 'variant'>) {
    return toast({ ...options, title: message, variant: 'info' })
  }

  // Promise-based toast for async operations
  function promise<T>(
    promise: Promise<T>,
    options: {
      loading: string
      success: string | ((data: T) => string)
      error: string | ((error: Error) => string)
    }
  ) {
    return sonnerToast.promise(promise, options)
  }

  // Dismiss toasts
  function dismiss(toastId?: string | number) {
    if (toastId) {
      sonnerToast.dismiss(toastId)
    } else {
      sonnerToast.dismiss()
    }
  }

  return {
    toast,
    success,
    error,
    warning,
    info,
    promise,
    dismiss
  }
}

// Export types for external use
export type { ExternalToast as SonnerOptions }
```

**Step 3: Modificar App.vue para añadir Toaster**

`packages/ui/src/client/App.vue`:

```vue
<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { RouterView } from 'vue-router'
import { QueryClient, QueryClientProvider } from '@tanstack/vue-query'
import { Toaster } from 'sonner'
import Sidebar from './components/Sidebar.vue'
import { useTheme } from './composables/useTheme'

// Initialize Vue Query client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60, // 1 minute
      retry: 2
    }
  }
})

// Sidebar state
const sidebarCollapsed = ref(false)

// Initialize theme
const { isDark } = useTheme()

// WebSocket connection for file watching
let ws: WebSocket | null = null

onMounted(() => {
  // WebSocket will be connected in Task 24
})

onUnmounted(() => {
  if (ws) {
    ws.close()
  }
})
</script>

<template>
  <QueryClientProvider :client="queryClient">
    <div class="flex h-screen bg-zinc-950 text-zinc-100">
      <!-- Sidebar -->
      <Sidebar v-model:collapsed="sidebarCollapsed" />

      <!-- Main Content -->
      <main class="flex-1 overflow-hidden">
        <RouterView />
      </main>
    </div>

    <!-- Toast Container -->
    <Toaster
      position="bottom-right"
      :theme="isDark ? 'dark' : 'light'"
      :toastOptions="{
        style: {
          background: isDark ? '#18181b' : '#ffffff',
          border: isDark ? '1px solid #27272a' : '1px solid #e4e4e7',
          color: isDark ? '#fafafa' : '#18181b'
        },
        classNames: {
          toast: 'group',
          title: 'text-sm font-medium',
          description: 'text-sm opacity-80',
          actionButton: 'bg-indigo-600 text-white text-sm font-medium',
          cancelButton: 'bg-zinc-700 text-zinc-100 text-sm font-medium'
        }
      }"
      :visibleToasts="5"
      richColors
      closeButton
    />
  </QueryClientProvider>
</template>

<style>
/* Sonner toast customization */
[data-sonner-toaster] {
  --width: 380px;
}

[data-sonner-toast] {
  padding: 16px;
  border-radius: 12px;
}

[data-sonner-toast][data-type="success"] {
  --normal-bg: #052e16;
  --normal-border: #14532d;
  --normal-text: #4ade80;
}

[data-sonner-toast][data-type="error"] {
  --normal-bg: #450a0a;
  --normal-border: #7f1d1d;
  --normal-text: #f87171;
}

[data-sonner-toast][data-type="warning"] {
  --normal-bg: #451a03;
  --normal-border: #78350f;
  --normal-text: #fbbf24;
}

[data-sonner-toast][data-type="info"] {
  --normal-bg: #0c1929;
  --normal-border: #1e3a5f;
  --normal-text: #60a5fa;
}
</style>
```

**Step 4: Actualizar package.json con sonner**

Añadir a devDependencies en `packages/ui/package.json`:

```json
"sonner": "^1.7.1"
```

**Step 5: Commit**

```bash
git add packages/ui/src/client/composables/useToast.ts packages/ui/src/client/App.vue packages/ui/package.json
git commit -m "feat(ui): add toast notification system using sonner"
```

---

## Task 23: Markdown preview

**Files:**
- Create: `packages/ui/src/client/components/MarkdownPreview.vue`
- Modify: `packages/ui/src/client/components/IssueModal.vue`

Usar marked para renderizar markdown. Tabs en descripción: Edit | Preview. Estilos prose de Tailwind.

**Step 1: Instalar marked (ya incluido en package.json)**

Ya tenemos `marked` en devDependencies.

**Step 2: Crear MarkdownPreview.vue**

`packages/ui/src/client/components/MarkdownPreview.vue`:

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { marked } from 'marked'
import DOMPurify from 'dompurify'

interface Props {
  content: string
  class?: string
}

const props = withDefaults(defineProps<Props>(), {
  content: '',
  class: ''
})

// Configure marked
marked.setOptions({
  breaks: true,
  gfm: true
})

// Render markdown to HTML with sanitization
const renderedHtml = computed(() => {
  if (!props.content) {
    return '<p class="text-zinc-500 italic">No content to preview</p>'
  }

  try {
    const rawHtml = marked(props.content) as string
    // Sanitize HTML to prevent XSS
    return DOMPurify.sanitize(rawHtml, {
      ALLOWED_TAGS: [
        'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
        'p', 'br', 'hr',
        'ul', 'ol', 'li',
        'blockquote', 'pre', 'code',
        'strong', 'em', 'del', 's',
        'a', 'img',
        'table', 'thead', 'tbody', 'tr', 'th', 'td',
        'div', 'span'
      ],
      ALLOWED_ATTR: ['href', 'src', 'alt', 'title', 'class', 'target', 'rel']
    })
  } catch (error) {
    console.error('Markdown parsing error:', error)
    return '<p class="text-red-400">Error rendering markdown</p>'
  }
})
</script>

<template>
  <div
    :class="['markdown-preview prose prose-invert prose-sm max-w-none', props.class]"
    v-html="renderedHtml"
  />
</template>

<style scoped>
/* Markdown preview styles - Tailwind prose with dark mode adjustments */
.markdown-preview {
  @apply text-zinc-300;
}

.markdown-preview :deep(h1) {
  @apply text-xl font-bold text-zinc-100 border-b border-zinc-700 pb-2 mb-4;
}

.markdown-preview :deep(h2) {
  @apply text-lg font-semibold text-zinc-100 border-b border-zinc-800 pb-1.5 mb-3;
}

.markdown-preview :deep(h3) {
  @apply text-base font-semibold text-zinc-200 mb-2;
}

.markdown-preview :deep(h4),
.markdown-preview :deep(h5),
.markdown-preview :deep(h6) {
  @apply text-sm font-medium text-zinc-200 mb-2;
}

.markdown-preview :deep(p) {
  @apply mb-3 leading-relaxed;
}

.markdown-preview :deep(a) {
  @apply text-indigo-400 hover:text-indigo-300 underline;
}

.markdown-preview :deep(strong) {
  @apply font-semibold text-zinc-100;
}

.markdown-preview :deep(em) {
  @apply italic;
}

.markdown-preview :deep(del),
.markdown-preview :deep(s) {
  @apply line-through text-zinc-500;
}

.markdown-preview :deep(ul) {
  @apply list-disc list-inside mb-3 space-y-1;
}

.markdown-preview :deep(ol) {
  @apply list-decimal list-inside mb-3 space-y-1;
}

.markdown-preview :deep(li) {
  @apply text-zinc-300;
}

.markdown-preview :deep(li > ul),
.markdown-preview :deep(li > ol) {
  @apply ml-4 mt-1 mb-0;
}

.markdown-preview :deep(blockquote) {
  @apply border-l-4 border-zinc-600 pl-4 py-1 my-3 italic text-zinc-400 bg-zinc-800/50 rounded-r;
}

.markdown-preview :deep(code) {
  @apply font-mono text-sm bg-zinc-800 text-pink-400 px-1.5 py-0.5 rounded;
}

.markdown-preview :deep(pre) {
  @apply bg-zinc-800 rounded-lg p-4 my-3 overflow-x-auto;
}

.markdown-preview :deep(pre code) {
  @apply bg-transparent p-0 text-zinc-300;
}

.markdown-preview :deep(hr) {
  @apply border-zinc-700 my-4;
}

.markdown-preview :deep(img) {
  @apply max-w-full h-auto rounded-lg my-3;
}

.markdown-preview :deep(table) {
  @apply w-full border-collapse my-3;
}

.markdown-preview :deep(th) {
  @apply border border-zinc-700 bg-zinc-800 px-3 py-2 text-left text-zinc-100 font-medium;
}

.markdown-preview :deep(td) {
  @apply border border-zinc-700 px-3 py-2;
}

.markdown-preview :deep(tr:nth-child(even)) {
  @apply bg-zinc-800/30;
}

/* Task lists (GFM) */
.markdown-preview :deep(input[type="checkbox"]) {
  @apply mr-2 accent-indigo-500;
}
</style>
```

**Step 3: Añadir DOMPurify al package.json**

```json
"dompurify": "^3.2.2",
"@types/dompurify": "^3.0.5"
```

**Step 4: Modificar IssueModal.vue para añadir tabs Edit/Preview**

Actualizar la sección de descripción en `packages/ui/src/client/components/IssueModal.vue`:

```vue
<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import { useMutation, useQueryClient } from '@tanstack/vue-query'
import type { Issue, IssueType, Priority, Status } from '../lib/types'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from './ui/dialog'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { Textarea } from './ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from './ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs'
import MarkdownPreview from './MarkdownPreview.vue'
import { useToast } from '../composables/useToast'
import {
  Save,
  Loader2,
  Trash2,
  AlertTriangle,
  Bug,
  Lightbulb,
  CheckSquare,
  BookOpen,
  FileText,
  Eye
} from 'lucide-vue-next'

const API_BASE = import.meta.env.DEV ? 'http://localhost:3456/api' : '/api'

// Props
interface Props {
  open: boolean
  issue?: Issue | null
  mode?: 'create' | 'edit'
  defaultStatus?: Status
}

const props = withDefaults(defineProps<Props>(), {
  issue: null,
  mode: 'create',
  defaultStatus: 'backlog'
})

// Emits
const emit = defineEmits<{
  'update:open': [value: boolean]
  saved: [issue: Issue]
  deleted: [issueId: string]
}>()

const queryClient = useQueryClient()
const { toast } = useToast()

// Form state
const formData = ref<Partial<Issue>>({
  title: '',
  description: '',
  type: 'task',
  priority: 'medium',
  status: 'backlog',
  storyPoints: undefined,
  assignee: '',
  labels: [],
  sprint: ''
})

// Description tab state
const descriptionTab = ref<'edit' | 'preview'>('edit')

// Validation state
const errors = ref<Record<string, string>>({})

// Issue type options
const issueTypes: { value: IssueType; label: string; icon: typeof Bug }[] = [
  { value: 'bug', label: 'Bug', icon: Bug },
  { value: 'feature', label: 'Feature', icon: Lightbulb },
  { value: 'task', label: 'Task', icon: CheckSquare },
  { value: 'story', label: 'Story', icon: BookOpen },
  { value: 'epic', label: 'Epic', icon: FileText }
]

// Priority options
const priorities: { value: Priority; label: string; color: string }[] = [
  { value: 'critical', label: 'Critical', color: 'text-red-500' },
  { value: 'high', label: 'High', color: 'text-orange-500' },
  { value: 'medium', label: 'Medium', color: 'text-yellow-500' },
  { value: 'low', label: 'Low', color: 'text-green-500' }
]

// Status options
const statuses: { value: Status; label: string }[] = [
  { value: 'backlog', label: 'Backlog' },
  { value: 'todo', label: 'To Do' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'in_review', label: 'In Review' },
  { value: 'done', label: 'Done' }
]

// Story point options
const storyPointOptions = [1, 2, 3, 5, 8, 13, 21]

// Initialize form data when modal opens or issue changes
watch(
  () => [props.open, props.issue],
  ([open, issue]) => {
    if (open) {
      descriptionTab.value = 'edit'
      errors.value = {}

      if (props.mode === 'edit' && issue) {
        formData.value = {
          ...issue,
          labels: issue.labels || []
        }
      } else {
        formData.value = {
          title: '',
          description: '',
          type: 'task',
          priority: 'medium',
          status: props.defaultStatus,
          storyPoints: undefined,
          assignee: '',
          labels: [],
          sprint: ''
        }
      }
    }
  },
  { immediate: true }
)

// Validate form
function validate(): boolean {
  errors.value = {}

  if (!formData.value.title?.trim()) {
    errors.value.title = 'Title is required'
  }

  return Object.keys(errors.value).length === 0
}

// Create mutation
const createMutation = useMutation({
  mutationFn: async (data: Partial<Issue>) => {
    const response = await fetch(`${API_BASE}/issues`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })
    if (!response.ok) throw new Error('Failed to create issue')
    return response.json()
  },
  onSuccess: (newIssue) => {
    queryClient.invalidateQueries({ queryKey: ['issues'] })
    toast({
      title: 'Issue created',
      description: `${newIssue.key || newIssue.title} has been created.`,
      variant: 'success'
    })
    emit('saved', newIssue)
    emit('update:open', false)
  },
  onError: () => {
    toast({
      title: 'Error',
      description: 'Failed to create issue. Please try again.',
      variant: 'destructive'
    })
  }
})

// Update mutation
const updateMutation = useMutation({
  mutationFn: async (data: Partial<Issue>) => {
    const response = await fetch(`${API_BASE}/issues/${props.issue?.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })
    if (!response.ok) throw new Error('Failed to update issue')
    return response.json()
  },
  onSuccess: (updatedIssue) => {
    queryClient.invalidateQueries({ queryKey: ['issues'] })
    toast({
      title: 'Issue updated',
      description: `${updatedIssue.key || updatedIssue.title} has been updated.`,
      variant: 'success'
    })
    emit('saved', updatedIssue)
    emit('update:open', false)
  },
  onError: () => {
    toast({
      title: 'Error',
      description: 'Failed to update issue. Please try again.',
      variant: 'destructive'
    })
  }
})

// Delete mutation
const deleteMutation = useMutation({
  mutationFn: async () => {
    const response = await fetch(`${API_BASE}/issues/${props.issue?.id}`, {
      method: 'DELETE'
    })
    if (!response.ok) throw new Error('Failed to delete issue')
    return response.json()
  },
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['issues'] })
    toast({
      title: 'Issue deleted',
      description: 'The issue has been permanently deleted.',
      variant: 'success'
    })
    emit('deleted', props.issue!.id)
    emit('update:open', false)
  },
  onError: () => {
    toast({
      title: 'Error',
      description: 'Failed to delete issue. Please try again.',
      variant: 'destructive'
    })
  }
})

// Computed
const isLoading = computed(() =>
  createMutation.isPending.value ||
  updateMutation.isPending.value ||
  deleteMutation.isPending.value
)

const modalTitle = computed(() =>
  props.mode === 'edit' ? `Edit Issue${props.issue?.key ? ` - ${props.issue.key}` : ''}` : 'Create New Issue'
)

// Handlers
function handleSubmit() {
  if (!validate()) return

  if (props.mode === 'edit') {
    updateMutation.mutate(formData.value)
  } else {
    createMutation.mutate(formData.value)
  }
}

function handleDelete() {
  if (confirm('Are you sure you want to delete this issue? This action cannot be undone.')) {
    deleteMutation.mutate()
  }
}

function handleClose() {
  emit('update:open', false)
}

// Labels handling
const labelsInput = ref('')

function addLabel() {
  const label = labelsInput.value.trim()
  if (label && !formData.value.labels?.includes(label)) {
    formData.value.labels = [...(formData.value.labels || []), label]
  }
  labelsInput.value = ''
}

function removeLabel(label: string) {
  formData.value.labels = formData.value.labels?.filter(l => l !== label) || []
}
</script>

<template>
  <Dialog :open="open" @update:open="emit('update:open', $event)">
    <DialogContent class="max-w-2xl max-h-[90vh] overflow-y-auto bg-zinc-900 border-zinc-800">
      <DialogHeader>
        <DialogTitle class="text-zinc-100">{{ modalTitle }}</DialogTitle>
        <DialogDescription class="text-zinc-500">
          {{ mode === 'edit' ? 'Make changes to this issue.' : 'Fill in the details to create a new issue.' }}
        </DialogDescription>
      </DialogHeader>

      <form @submit.prevent="handleSubmit" class="space-y-5 py-4">
        <!-- Title -->
        <div class="space-y-2">
          <Label for="title" class="text-zinc-300">Title *</Label>
          <Input
            id="title"
            v-model="formData.title"
            placeholder="Enter issue title"
            :class="[
              'bg-zinc-800 border-zinc-700 text-zinc-100 placeholder:text-zinc-500',
              errors.title && 'border-red-500'
            ]"
          />
          <p v-if="errors.title" class="text-sm text-red-400">{{ errors.title }}</p>
        </div>

        <!-- Type & Priority Row -->
        <div class="grid grid-cols-2 gap-4">
          <!-- Type -->
          <div class="space-y-2">
            <Label class="text-zinc-300">Type</Label>
            <Select v-model="formData.type">
              <SelectTrigger class="bg-zinc-800 border-zinc-700 text-zinc-100">
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent class="bg-zinc-800 border-zinc-700">
                <SelectItem
                  v-for="type in issueTypes"
                  :key="type.value"
                  :value="type.value"
                  class="text-zinc-100 focus:bg-zinc-700"
                >
                  <div class="flex items-center gap-2">
                    <component :is="type.icon" class="w-4 h-4" />
                    {{ type.label }}
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <!-- Priority -->
          <div class="space-y-2">
            <Label class="text-zinc-300">Priority</Label>
            <Select v-model="formData.priority">
              <SelectTrigger class="bg-zinc-800 border-zinc-700 text-zinc-100">
                <SelectValue placeholder="Select priority" />
              </SelectTrigger>
              <SelectContent class="bg-zinc-800 border-zinc-700">
                <SelectItem
                  v-for="priority in priorities"
                  :key="priority.value"
                  :value="priority.value"
                  class="text-zinc-100 focus:bg-zinc-700"
                >
                  <span :class="priority.color">{{ priority.label }}</span>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <!-- Status & Story Points Row -->
        <div class="grid grid-cols-2 gap-4">
          <!-- Status -->
          <div class="space-y-2">
            <Label class="text-zinc-300">Status</Label>
            <Select v-model="formData.status">
              <SelectTrigger class="bg-zinc-800 border-zinc-700 text-zinc-100">
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent class="bg-zinc-800 border-zinc-700">
                <SelectItem
                  v-for="status in statuses"
                  :key="status.value"
                  :value="status.value"
                  class="text-zinc-100 focus:bg-zinc-700"
                >
                  {{ status.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <!-- Story Points -->
          <div class="space-y-2">
            <Label class="text-zinc-300">Story Points</Label>
            <Select v-model="formData.storyPoints">
              <SelectTrigger class="bg-zinc-800 border-zinc-700 text-zinc-100">
                <SelectValue placeholder="Select points" />
              </SelectTrigger>
              <SelectContent class="bg-zinc-800 border-zinc-700">
                <SelectItem
                  v-for="points in storyPointOptions"
                  :key="points"
                  :value="points"
                  class="text-zinc-100 focus:bg-zinc-700"
                >
                  {{ points }} {{ points === 1 ? 'point' : 'points' }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <!-- Description with Tabs -->
        <div class="space-y-2">
          <Label class="text-zinc-300">Description</Label>
          <Tabs v-model="descriptionTab" class="w-full">
            <TabsList class="grid w-full grid-cols-2 bg-zinc-800 h-9">
              <TabsTrigger value="edit" class="data-[state=active]:bg-zinc-700 text-sm">
                <FileText class="w-4 h-4 mr-1.5" />
                Edit
              </TabsTrigger>
              <TabsTrigger value="preview" class="data-[state=active]:bg-zinc-700 text-sm">
                <Eye class="w-4 h-4 mr-1.5" />
                Preview
              </TabsTrigger>
            </TabsList>
            <TabsContent value="edit" class="mt-2">
              <Textarea
                v-model="formData.description"
                placeholder="Describe the issue... (Markdown supported)"
                class="min-h-[150px] bg-zinc-800 border-zinc-700 text-zinc-100 placeholder:text-zinc-500 font-mono text-sm"
              />
            </TabsContent>
            <TabsContent value="preview" class="mt-2">
              <div class="min-h-[150px] p-3 bg-zinc-800 border border-zinc-700 rounded-md overflow-auto">
                <MarkdownPreview :content="formData.description || ''" />
              </div>
            </TabsContent>
          </Tabs>
          <p class="text-xs text-zinc-500">Supports Markdown: **bold**, *italic*, `code`, lists, etc.</p>
        </div>

        <!-- Assignee -->
        <div class="space-y-2">
          <Label for="assignee" class="text-zinc-300">Assignee</Label>
          <Input
            id="assignee"
            v-model="formData.assignee"
            placeholder="Enter assignee name"
            class="bg-zinc-800 border-zinc-700 text-zinc-100 placeholder:text-zinc-500"
          />
        </div>

        <!-- Labels -->
        <div class="space-y-2">
          <Label class="text-zinc-300">Labels</Label>
          <div class="flex gap-2">
            <Input
              v-model="labelsInput"
              placeholder="Add a label"
              class="bg-zinc-800 border-zinc-700 text-zinc-100 placeholder:text-zinc-500"
              @keydown.enter.prevent="addLabel"
            />
            <Button type="button" variant="outline" @click="addLabel">Add</Button>
          </div>
          <div v-if="formData.labels?.length" class="flex flex-wrap gap-2 mt-2">
            <span
              v-for="label in formData.labels"
              :key="label"
              class="inline-flex items-center gap-1 px-2 py-1 bg-zinc-800 text-zinc-300 rounded-full text-sm"
            >
              {{ label }}
              <button
                type="button"
                @click="removeLabel(label)"
                class="hover:text-red-400"
              >
                ×
              </button>
            </span>
          </div>
        </div>
      </form>

      <DialogFooter class="flex justify-between">
        <div>
          <Button
            v-if="mode === 'edit'"
            type="button"
            variant="destructive"
            @click="handleDelete"
            :disabled="isLoading"
          >
            <Trash2 class="w-4 h-4 mr-2" />
            Delete
          </Button>
        </div>
        <div class="flex gap-2">
          <Button
            type="button"
            variant="ghost"
            @click="handleClose"
            :disabled="isLoading"
          >
            Cancel
          </Button>
          <Button
            type="button"
            @click="handleSubmit"
            :disabled="isLoading"
          >
            <Loader2 v-if="isLoading" class="w-4 h-4 mr-2 animate-spin" />
            <Save v-else class="w-4 h-4 mr-2" />
            {{ mode === 'edit' ? 'Save Changes' : 'Create Issue' }}
          </Button>
        </div>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
```

**Step 5: Commit**

```bash
git add packages/ui/src/client/components/MarkdownPreview.vue packages/ui/src/client/components/IssueModal.vue packages/ui/package.json
git commit -m "feat(ui): add markdown preview in issue description with Edit/Preview tabs"
```

---

## Task 24: Integración WebSocket → Vue Query

**Files:**
- Modify: `packages/ui/src/client/App.vue`

Escuchar eventos WS y invalidar queries de vue-query. Mostrar toast cuando hay cambios externos.

**Step 1: Actualizar App.vue con WebSocket integration**

`packages/ui/src/client/App.vue`:

```vue
<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { RouterView } from 'vue-router'
import { QueryClient, QueryClientProvider, useQueryClient } from '@tanstack/vue-query'
import { Toaster } from 'sonner'
import Sidebar from './components/Sidebar.vue'
import { useTheme } from './composables/useTheme'
import { useToast } from './composables/useToast'

// Initialize Vue Query client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60, // 1 minute
      retry: 2
    }
  }
})

// Sidebar state
const sidebarCollapsed = ref(false)

// Initialize theme
const { isDark } = useTheme()

// Toast
const { toast, info } = useToast()

// WebSocket connection state
const wsConnected = ref(false)
const wsReconnectAttempts = ref(0)
const MAX_RECONNECT_ATTEMPTS = 5
const RECONNECT_DELAY = 3000

// WebSocket connection for file watching
let ws: WebSocket | null = null
let reconnectTimeout: ReturnType<typeof setTimeout> | null = null

// WebSocket message types
interface WSMessage {
  type: 'connected' | 'file-change' | 'issues-updated' | 'sprints-updated' | 'error'
  data?: {
    file?: string
    action?: 'add' | 'change' | 'unlink'
    count?: number
    message?: string
  }
}

function connectWebSocket() {
  // Determine WebSocket URL
  const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
  const wsHost = import.meta.env.DEV ? 'localhost:3456' : window.location.host
  const wsUrl = `${wsProtocol}//${wsHost}/ws`

  try {
    ws = new WebSocket(wsUrl)

    ws.onopen = () => {
      console.log('[WS] Connected to file watcher')
      wsConnected.value = true
      wsReconnectAttempts.value = 0

      // Show connected toast on reconnect
      if (wsReconnectAttempts.value > 0) {
        toast({
          title: 'Reconnected',
          description: 'File watcher connection restored.',
          variant: 'success'
        })
      }
    }

    ws.onmessage = (event) => {
      try {
        const message: WSMessage = JSON.parse(event.data)
        handleWSMessage(message)
      } catch (error) {
        console.error('[WS] Failed to parse message:', error)
      }
    }

    ws.onerror = (error) => {
      console.error('[WS] Error:', error)
    }

    ws.onclose = (event) => {
      console.log('[WS] Disconnected:', event.code, event.reason)
      wsConnected.value = false
      ws = null

      // Attempt to reconnect
      if (wsReconnectAttempts.value < MAX_RECONNECT_ATTEMPTS) {
        wsReconnectAttempts.value++
        console.log(`[WS] Reconnecting in ${RECONNECT_DELAY}ms (attempt ${wsReconnectAttempts.value}/${MAX_RECONNECT_ATTEMPTS})`)

        reconnectTimeout = setTimeout(() => {
          connectWebSocket()
        }, RECONNECT_DELAY)
      } else {
        toast({
          title: 'Connection lost',
          description: 'Unable to connect to file watcher. Changes may not be reflected automatically.',
          variant: 'warning',
          duration: 10000
        })
      }
    }
  } catch (error) {
    console.error('[WS] Failed to connect:', error)
  }
}

function handleWSMessage(message: WSMessage) {
  switch (message.type) {
    case 'connected':
      console.log('[WS] Server acknowledged connection')
      break

    case 'file-change':
      handleFileChange(message.data)
      break

    case 'issues-updated':
      // Invalidate issues query
      queryClient.invalidateQueries({ queryKey: ['issues'] })
      info('Issues updated', {
        description: `${message.data?.count || 'Some'} issues have been updated externally.`
      })
      break

    case 'sprints-updated':
      // Invalidate sprints query
      queryClient.invalidateQueries({ queryKey: ['sprints'] })
      info('Sprints updated', {
        description: 'Sprint data has been updated externally.'
      })
      break

    case 'error':
      console.error('[WS] Server error:', message.data?.message)
      toast({
        title: 'File watcher error',
        description: message.data?.message || 'An error occurred with the file watcher.',
        variant: 'error'
      })
      break

    default:
      console.log('[WS] Unknown message type:', message.type)
  }
}

function handleFileChange(data?: WSMessage['data']) {
  if (!data?.file) return

  const { file, action } = data

  // Determine what to invalidate based on file path
  if (file.includes('issues') || file.endsWith('.yaml') || file.endsWith('.yml')) {
    if (file.includes('sprint')) {
      queryClient.invalidateQueries({ queryKey: ['sprints'] })
    } else {
      queryClient.invalidateQueries({ queryKey: ['issues'] })
    }
  }

  // Show toast for file changes
  const actionText = action === 'add' ? 'added' : action === 'unlink' ? 'removed' : 'modified'
  const fileName = file.split('/').pop() || file

  info(`File ${actionText}`, {
    description: `${fileName} was ${actionText}. Data refreshed automatically.`,
    duration: 3000
  })
}

function disconnectWebSocket() {
  if (reconnectTimeout) {
    clearTimeout(reconnectTimeout)
    reconnectTimeout = null
  }

  if (ws) {
    ws.close(1000, 'Client disconnecting')
    ws = null
  }
}

onMounted(() => {
  connectWebSocket()
})

onUnmounted(() => {
  disconnectWebSocket()
})

// Reconnect when window regains focus (useful after sleep/hibernate)
if (typeof window !== 'undefined') {
  window.addEventListener('focus', () => {
    if (!wsConnected.value && wsReconnectAttempts.value >= MAX_RECONNECT_ATTEMPTS) {
      wsReconnectAttempts.value = 0
      connectWebSocket()
    }
  })
}
</script>

<template>
  <QueryClientProvider :client="queryClient">
    <div class="flex h-screen bg-zinc-950 text-zinc-100">
      <!-- Sidebar -->
      <Sidebar v-model:collapsed="sidebarCollapsed" />

      <!-- Main Content -->
      <main class="flex-1 overflow-hidden relative">
        <RouterView />

        <!-- WebSocket Connection Indicator (dev only) -->
        <div
          v-if="import.meta.env.DEV"
          class="absolute bottom-4 left-4 flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium"
          :class="wsConnected ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'"
        >
          <span
            class="w-2 h-2 rounded-full"
            :class="wsConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'"
          />
          {{ wsConnected ? 'Live' : 'Disconnected' }}
        </div>
      </main>
    </div>

    <!-- Toast Container -->
    <Toaster
      position="bottom-right"
      :theme="isDark ? 'dark' : 'light'"
      :toastOptions="{
        style: {
          background: isDark ? '#18181b' : '#ffffff',
          border: isDark ? '1px solid #27272a' : '1px solid #e4e4e7',
          color: isDark ? '#fafafa' : '#18181b'
        },
        classNames: {
          toast: 'group',
          title: 'text-sm font-medium',
          description: 'text-sm opacity-80',
          actionButton: 'bg-indigo-600 text-white text-sm font-medium',
          cancelButton: 'bg-zinc-700 text-zinc-100 text-sm font-medium'
        }
      }"
      :visibleToasts="5"
      richColors
      closeButton
    />
  </QueryClientProvider>
</template>

<style>
/* Sonner toast customization */
[data-sonner-toaster] {
  --width: 380px;
}

[data-sonner-toast] {
  padding: 16px;
  border-radius: 12px;
}

[data-sonner-toast][data-type="success"] {
  --normal-bg: #052e16;
  --normal-border: #14532d;
  --normal-text: #4ade80;
}

[data-sonner-toast][data-type="error"] {
  --normal-bg: #450a0a;
  --normal-border: #7f1d1d;
  --normal-text: #f87171;
}

[data-sonner-toast][data-type="warning"] {
  --normal-bg: #451a03;
  --normal-border: #78350f;
  --normal-text: #fbbf24;
}

[data-sonner-toast][data-type="info"] {
  --normal-bg: #0c1929;
  --normal-border: #1e3a5f;
  --normal-text: #60a5fa;
}
</style>
```

**Step 2: Commit**

```bash
git add packages/ui/src/client/App.vue
git commit -m "feat(ui): integrate WebSocket with Vue Query for real-time data sync"
```

---

## Task 25: Build scripts

**Files:**
- Modify: `packages/ui/package.json`
- Create: `packages/ui/tsup.config.ts`

Scripts: `build:client` (vite), `build:server` (tsup), `build` (ambos), `prepublishOnly`. El paquete npm incluye dist/ con cliente y servidor.

**Step 1: Crear tsup.config.ts**

`packages/ui/tsup.config.ts`:

```typescript
import { defineConfig } from 'tsup'

export default defineConfig({
  entry: {
    index: 'src/server/index.ts',
    cli: 'bin/cli.ts'
  },
  format: ['esm'],
  target: 'node18',
  outDir: 'dist/server',
  dts: true,
  splitting: false,
  sourcemap: true,
  clean: true,
  shims: true,
  external: [
    // Node.js built-ins
    'fs',
    'path',
    'http',
    'url',
    'events',
    'stream',
    'util',
    'os',
    'child_process',
    // Dependencies that should not be bundled
    'express',
    'ws',
    'chokidar',
    'commander',
    'open',
    'yaml',
    'glob'
  ],
  esbuildOptions(options) {
    options.banner = {
      js: '#!/usr/bin/env node'
    }
  },
  // Define environment variables
  define: {
    'process.env.NODE_ENV': '"production"'
  },
  // Handle dynamic imports
  noExternal: []
})
```

**Step 2: Actualizar package.json con scripts completos**

`packages/ui/package.json`:

```json
{
  "name": "@scrum-claude/ui",
  "version": "0.1.0",
  "description": "Web UI for Scrum Claude - Local Jira-like interface for YAML-based project management",
  "type": "module",
  "bin": {
    "scrum-claude": "./dist/server/cli.js"
  },
  "main": "./dist/server/index.js",
  "types": "./dist/server/index.d.ts",
  "exports": {
    ".": {
      "import": "./dist/server/index.js",
      "types": "./dist/server/index.d.ts"
    },
    "./cli": {
      "import": "./dist/server/cli.js"
    }
  },
  "files": [
    "dist",
    "bin",
    "README.md"
  ],
  "scripts": {
    "dev": "concurrently \"npm run dev:client\" \"npm run dev:server\"",
    "dev:client": "vite",
    "dev:server": "tsx watch src/server/index.ts",
    "build": "npm run build:client && npm run build:server",
    "build:client": "vite build",
    "build:server": "tsup",
    "start": "node dist/server/index.js",
    "preview": "vite preview",
    "typecheck": "vue-tsc --noEmit",
    "typecheck:server": "tsc --noEmit -p tsconfig.server.json",
    "lint": "eslint src --ext .ts,.vue",
    "test": "vitest",
    "clean": "rimraf dist",
    "prepublishOnly": "npm run clean && npm run typecheck && npm run build"
  },
  "dependencies": {
    "express": "^4.21.2",
    "ws": "^8.18.0",
    "chokidar": "^4.0.3",
    "open": "^10.1.0",
    "commander": "^12.1.0",
    "yaml": "^2.7.0",
    "glob": "^11.0.0"
  },
  "devDependencies": {
    "@types/dompurify": "^3.0.5",
    "@types/express": "^5.0.0",
    "@types/node": "^22.10.2",
    "@types/ws": "^8.5.13",
    "@vitejs/plugin-vue": "^5.2.1",
    "@vueuse/core": "^12.3.0",
    "@tanstack/vue-query": "^5.64.1",
    "autoprefixer": "^10.4.20",
    "chart.js": "^4.4.7",
    "class-variance-authority": "^0.7.1",
    "clsx": "^2.1.1",
    "concurrently": "^9.1.0",
    "dompurify": "^3.2.2",
    "lucide-vue-next": "^0.468.0",
    "marked": "^15.0.4",
    "postcss": "^8.4.49",
    "radix-vue": "^1.9.11",
    "rimraf": "^6.0.1",
    "sonner": "^1.7.1",
    "tailwind-merge": "^2.6.0",
    "tailwindcss": "^3.4.17",
    "tailwindcss-animate": "^1.0.7",
    "tsup": "^8.3.5",
    "tsx": "^4.19.2",
    "typescript": "^5.7.2",
    "vite": "^6.0.5",
    "vitest": "^2.1.8",
    "vue": "^3.5.13",
    "vue-chartjs": "^5.3.2",
    "vue-router": "^4.5.0",
    "vue-tsc": "^2.2.0",
    "vuedraggable": "^4.1.0"
  },
  "peerDependencies": {
    "vue": "^3.5.0"
  },
  "engines": {
    "node": ">=18.0.0"
  },
  "keywords": [
    "scrum",
    "agile",
    "project-management",
    "kanban",
    "vue",
    "cli",
    "yaml"
  ],
  "repository": {
    "type": "git",
    "url": "https://github.com/your-username/scrum-claude.git",
    "directory": "packages/ui"
  },
  "license": "MIT",
  "author": "Scrum Claude Team"
}
```

**Step 3: Crear tsconfig.server.json para server type checking**

`packages/ui/tsconfig.server.json`:

```json
{
  "extends": "./tsconfig.json",
  "compilerOptions": {
    "module": "ESNext",
    "moduleResolution": "bundler",
    "outDir": "./dist/server",
    "declaration": true,
    "declarationMap": true,
    "types": ["node"]
  },
  "include": [
    "src/server/**/*.ts",
    "bin/**/*.ts"
  ],
  "exclude": [
    "src/client",
    "node_modules",
    "dist"
  ]
}
```

**Step 4: Actualizar vite.config.ts para build de cliente**

`packages/ui/vite.config.ts`:

```typescript
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'

export default defineConfig({
  plugins: [vue()],
  root: 'src/client',
  publicDir: '../../public',
  build: {
    outDir: '../../dist/client',
    emptyOutDir: true,
    sourcemap: true,
    rollupOptions: {
      output: {
        manualChunks: {
          'vue-vendor': ['vue', 'vue-router'],
          'query': ['@tanstack/vue-query'],
          'ui': ['radix-vue', 'class-variance-authority', 'clsx', 'tailwind-merge'],
          'charts': ['chart.js', 'vue-chartjs'],
          'icons': ['lucide-vue-next']
        }
      }
    },
    chunkSizeWarningLimit: 600
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src/client')
    }
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3456',
        changeOrigin: true
      },
      '/ws': {
        target: 'ws://localhost:3456',
        ws: true
      }
    }
  }
})
```

**Step 5: Commit**

```bash
git add packages/ui/package.json packages/ui/tsup.config.ts packages/ui/tsconfig.server.json packages/ui/vite.config.ts
git commit -m "feat(ui): add complete build configuration for client and server"
```

---

## Task 26: Crear skill /agile:ui

**Files:**
- Create: `commands/ui.md`

Skill que ejecuta `npx scrum-claude ui` y explica qué hace.

**Step 1: Crear commands/ui.md**

`commands/ui.md`:

```markdown
---
name: ui
description: Launch the Scrum Claude web UI for visual project management
arguments:
  - name: port
    description: Port to run the server on (default: 3456)
    required: false
  - name: no-open
    description: Don't automatically open browser
    required: false
---

# /agile:ui - Launch Web UI

This skill launches the Scrum Claude web interface, providing a visual Kanban-style board for managing issues and sprints.

## What it does

1. **Starts a local Express server** that serves the Vue.js web application
2. **Watches for file changes** in your `.scrum-claude/` directory using chokidar
3. **Opens your default browser** to the UI (unless `--no-open` is specified)
4. **Provides real-time sync** via WebSocket when YAML files change externally

## Usage

```bash
# Basic usage - starts server and opens browser
npx scrum-claude ui

# Specify custom port
npx scrum-claude ui --port 8080

# Start without opening browser
npx scrum-claude ui --no-open
```

## Features Available in UI

### Kanban Board (`/kanban`)
- Drag & drop issues between columns (Backlog → To Do → In Progress → In Review → Done)
- Visual status of all issues at a glance
- Quick actions for issue management

### Backlog (`/backlog`)
- Sortable list of all backlog issues
- Priority-based organization
- Bulk actions support

### Sprints (`/sprints`)
- View all sprints with progress indicators
- Create new sprints with goals and dates
- Track story points and issue completion

### Reports (`/reports`)
- Velocity charts
- Burndown tracking
- Sprint comparison

### Settings (`/settings`)
- Theme toggle (Light/Dark/System)
- Project configuration

## Real-time Sync

The UI watches for changes to files in:
- `.scrum-claude/backlog/*.yaml`
- `.scrum-claude/sprints/*.yaml`
- `.scrum-claude/config.yaml`

When files change (e.g., from CLI commands or manual edits), the UI automatically refreshes.

## Requirements

- Node.js 18+
- A project with `.scrum-claude/` directory initialized

## Troubleshooting

**Port already in use:**
```bash
npx scrum-claude ui --port 3457
```

**Browser doesn't open:**
```bash
npx scrum-claude ui
# Then manually open http://localhost:3456
```

**Changes not reflecting:**
Check the connection indicator in bottom-left corner (dev mode). If disconnected, refresh the page.

## Implementation Notes

The UI reads and writes to the same YAML files used by the CLI and other skills:

```
.scrum-claude/
├── backlog/
│   ├── PROJ-1.yaml
│   └── PROJ-2.yaml
├── sprints/
│   └── sprint-1.yaml
└── config.yaml
```

Changes made in the UI are immediately reflected in these files, maintaining full compatibility with CLI workflows.
```

**Step 2: Commit**

```bash
git add commands/ui.md
git commit -m "feat(skills): add /agile:ui skill for launching web UI"
```

---

## Verificación Final

Pasos para probar end-to-end:

```bash
# 1. Navegar al paquete UI e instalar dependencias
cd packages/ui && npm install

# 2. Construir cliente y servidor
npm run build

# 3. Volver a la raíz del proyecto (donde hay un .scrum-claude/)
cd ../..

# 4. Ejecutar la UI
npx scrum-claude ui

# 5. Verificaciones:
#    - Se abre el navegador automáticamente en http://localhost:3456
#    - La sidebar muestra navegación: Dashboard, Kanban, Backlog, Sprints, Reports
#    - El Kanban muestra columnas con issues desde .scrum-claude/backlog/
#    - Drag & drop funciona y actualiza los archivos YAML
#    - El toggle de tema (Light/Dark/System) persiste en localStorage
#    - Los toasts aparecen al crear/mover issues
#    - El indicador WebSocket (en dev) muestra "Live"
#    - Editar un YAML manualmente dispara refresh automático
```

### Checklist de Verificación

- [ ] `npm install` completa sin errores
- [ ] `npm run build` genera `dist/client/` y `dist/server/`
- [ ] `npx scrum-claude ui` inicia servidor en puerto 3456
- [ ] Browser se abre automáticamente
- [ ] Dashboard carga con estadísticas
- [ ] Kanban muestra columnas con issues
- [ ] Drag & drop actualiza archivos YAML
- [ ] Tema dark/light funciona y persiste
- [ ] Toasts aparecen en acciones
- [ ] Markdown preview funciona en descripción de issues
- [ ] WebSocket sincroniza cambios externos
- [ ] `/agile:ui` skill documentado y funcional
