<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  LayoutGrid,
  List,
  Zap,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Moon,
  Sun,
} from 'lucide-vue-next'
import { useTheme } from '@/composables/useTheme'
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
const { isDark, toggleDark } = useTheme()

const navItems: NavItem[] = [
  { name: 'Kanban', path: '/', icon: LayoutGrid },
  { name: 'Backlog', path: '/backlog', icon: List },
  { name: 'Sprints', path: '/sprints', icon: Zap },
  { name: 'Metrics', path: '/metrics', icon: BarChart3 },
]

const isActive = (path: string) => {
  if (path === '/') return route.path === '/'
  return route.path.startsWith(path)
}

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
      'flex flex-col h-full bg-card border-r border-border transition-all duration-200',
      collapsed ? 'w-16' : 'w-56'
    )"
  >
    <!-- Logo -->
    <div
      :class="cn(
        'flex items-center h-14 px-4 border-b border-border',
        collapsed ? 'justify-center' : 'justify-between'
      )"
    >
      <div v-if="!collapsed" class="flex items-center gap-2">
        <div class="w-7 h-7 rounded-lg bg-primary flex items-center justify-center">
          <Zap class="w-4 h-4 text-primary-foreground" />
        </div>
        <span class="text-foreground font-semibold text-sm">Scrum Claude</span>
      </div>
      <div v-else class="w-7 h-7 rounded-lg bg-primary flex items-center justify-center">
        <Zap class="w-4 h-4 text-primary-foreground" />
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
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:text-foreground hover:bg-accent',
              collapsed && 'justify-center px-0'
            )"
          >
            <component :is="item.icon" class="w-5 h-5 shrink-0" />
            <span v-if="!collapsed">{{ item.name }}</span>
          </button>
        </li>
      </ul>
    </nav>

    <!-- Theme toggle and Collapse toggle -->
    <div class="p-2 border-t border-border space-y-1">
      <!-- Theme toggle -->
      <button
        @click="toggleDark()"
        :class="cn(
          'w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
          'text-muted-foreground hover:text-foreground hover:bg-accent',
          collapsed && 'justify-center px-0'
        )"
        :title="isDark ? 'Switch to light mode' : 'Switch to dark mode'"
      >
        <Moon v-if="isDark" class="w-5 h-5 shrink-0" />
        <Sun v-else class="w-5 h-5 shrink-0" />
        <span v-if="!collapsed">{{ isDark ? 'Light mode' : 'Dark mode' }}</span>
      </button>

      <!-- Collapse toggle -->
      <button
        @click="toggleCollapse"
        class="w-full flex items-center justify-center p-2 text-muted-foreground hover:text-foreground hover:bg-accent rounded-lg transition-colors"
      >
        <ChevronLeft v-if="!collapsed" class="w-5 h-5" />
        <ChevronRight v-else class="w-5 h-5" />
      </button>
    </div>
  </aside>
</template>
