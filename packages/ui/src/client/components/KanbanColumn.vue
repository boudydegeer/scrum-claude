<script setup lang="ts">
import { computed } from 'vue'
import IssueCard from './IssueCard.vue'
import { cn } from '@/lib/utils'
import type { ProjectIssue } from '@/composables/useBoard'

interface Props {
  status: string
  issues: ProjectIssue[]
}

const props = defineProps<Props>()

const emit = defineEmits<{
  issueClick: [issue: ProjectIssue]
}>()

// Total story points
const totalPoints = computed(() => {
  return props.issues.reduce((sum, issue) => sum + (issue.estimate || 0), 0)
})

// Status colors
const statusColors: Record<string, { dot: string; text: string }> = {
  'Backlog': { dot: 'bg-gray-500', text: 'text-gray-400' },
  'Todo': { dot: 'bg-blue-500', text: 'text-blue-400' },
  'In Progress': { dot: 'bg-amber-500', text: 'text-amber-400' },
  'Review': { dot: 'bg-purple-500', text: 'text-purple-400' },
  'Done': { dot: 'bg-emerald-500', text: 'text-emerald-400' },
  'Blocked': { dot: 'bg-red-500', text: 'text-red-400' },
}

const colors = computed(() => statusColors[props.status] || statusColors['Backlog'])
</script>

<template>
  <div class="flex flex-col w-72 min-w-72 bg-card/50 rounded-lg border border-border">
    <!-- Header -->
    <div class="flex items-center justify-between p-3 border-b border-border">
      <div class="flex items-center gap-2">
        <div :class="cn('w-2 h-2 rounded-full', colors.dot)" />
        <h3 :class="cn('text-sm font-semibold', colors.text)">{{ status }}</h3>
        <span class="px-1.5 py-0.5 text-xs font-medium rounded bg-muted text-muted-foreground">
          {{ issues.length }}
        </span>
      </div>
      <span v-if="totalPoints > 0" class="text-xs text-muted-foreground">
        {{ totalPoints }} pts
      </span>
    </div>

    <!-- Issues -->
    <div class="flex-1 p-2 space-y-2 overflow-y-auto max-h-[calc(100vh-220px)]">
      <IssueCard
        v-for="issue in issues"
        :key="issue.id"
        :issue="issue"
        @click="emit('issueClick', issue)"
      />
      <div
        v-if="issues.length === 0"
        class="flex items-center justify-center h-20 text-sm text-muted-foreground border border-dashed border-border rounded-lg"
      >
        No issues
      </div>
    </div>
  </div>
</template>
