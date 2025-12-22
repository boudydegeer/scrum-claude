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
