<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { Zap, RefreshCw } from 'lucide-vue-next'
import { useSprints } from '@/composables/useSprints'
import { useBoard } from '@/composables/useBoard'
import ConnectionStatus from './ConnectionStatus.vue'

const route = useRoute()
const { activeSprint, sprints, isLoading: sprintsLoading } = useSprints()
const { sync, isSyncing } = useBoard()

const pageTitle = computed(() => {
  const titles: Record<string, string> = {
    '/': 'Kanban Board',
    '/backlog': 'Backlog',
    '/sprints': 'Sprints',
    '/metrics': 'Metrics',
  }
  return titles[route.path] || 'Scrum Claude'
})

const sprintOptions = computed(() => {
  return sprints.value.filter(s => s.status === 'active' || s.status === 'planning')
})

const handleSync = () => {
  sync()
}
</script>

<template>
  <header class="h-14 bg-card border-b border-border flex items-center justify-between px-6">
    <!-- Page title -->
    <div class="flex items-center gap-4">
      <h1 class="text-foreground text-lg font-semibold">{{ pageTitle }}</h1>
    </div>

    <!-- Right side -->
    <div class="flex items-center gap-3">
      <!-- Sync button -->
      <button
        @click="handleSync"
        :disabled="isSyncing"
        class="flex items-center gap-2 px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground hover:bg-accent rounded-lg transition-colors disabled:opacity-50"
      >
        <RefreshCw :class="['w-4 h-4', isSyncing && 'animate-spin']" />
        <span class="hidden sm:inline">Sync</span>
      </button>

      <!-- Sprint indicator -->
      <div v-if="activeSprint" class="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-accent rounded-lg">
        <Zap class="w-4 h-4 text-primary" />
        <span class="text-sm text-foreground">{{ activeSprint.name }}</span>
      </div>

      <!-- Connection status -->
      <ConnectionStatus />
    </div>
  </header>
</template>
