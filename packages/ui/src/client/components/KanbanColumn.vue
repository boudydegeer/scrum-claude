<script setup lang="ts">
import { computed, ref } from 'vue'
import draggable from 'vuedraggable'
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
  issueMoved: [issue: ProjectIssue, toStatus: string]
  issuesReordered: [issues: ProjectIssue[]]
}>()

const isDragging = ref(false)

const totalPoints = computed(() => {
  return props.issues.reduce((sum, issue) => sum + (issue.estimate || 0), 0)
})

const statusColors: Record<string, { dot: string; text: string }> = {
  'Backlog': { dot: 'bg-gray-500', text: 'text-gray-400' },
  'Todo': { dot: 'bg-blue-500', text: 'text-blue-400' },
  'In Progress': { dot: 'bg-amber-500', text: 'text-amber-400' },
  'Review': { dot: 'bg-purple-500', text: 'text-purple-400' },
  'Done': { dot: 'bg-emerald-500', text: 'text-emerald-400' },
  'Blocked': { dot: 'bg-red-500', text: 'text-red-400' },
}

const colors = computed(() => statusColors[props.status] || statusColors['Backlog'])

function onDragStart() {
  isDragging.value = true
}

function onDragEnd() {
  isDragging.value = false
}

function onAdd(evt: any) {
  const issueId = evt.item?.dataset?.issueId
  if (issueId) {
    const issue = props.issues.find(i => i.id === issueId)
    if (issue) {
      emit('issueMoved', issue, props.status)
    }
  }
}

function onChange() {
  emit('issuesReordered', [...props.issues])
}
</script>

<template>
  <div :class="cn(
    'flex flex-col w-72 min-w-72 bg-card/50 rounded-lg border border-border transition-all',
    isDragging && 'ring-2 ring-primary/50'
  )">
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

    <!-- Draggable Issues -->
    <draggable
      :list="issues"
      group="kanban"
      item-key="id"
      ghost-class="opacity-50"
      drag-class="rotate-2 scale-105"
      :animation="200"
      class="flex-1 p-2 space-y-2 overflow-y-auto max-h-[calc(100vh-220px)] min-h-[80px]"
      @start="onDragStart"
      @end="onDragEnd"
      @add="onAdd"
      @change="onChange"
    >
      <template #item="{ element }">
        <div :data-issue-id="element.id">
          <IssueCard
            :issue="element"
            :dragging="isDragging"
            @click="emit('issueClick', element)"
          />
        </div>
      </template>

      <template #footer>
        <div
          v-if="issues.length === 0"
          :class="cn(
            'flex items-center justify-center h-20 text-sm text-muted-foreground border-2 border-dashed rounded-lg',
            isDragging ? 'border-primary/50 bg-primary/5' : 'border-border'
          )"
        >
          {{ isDragging ? 'Drop here' : 'No issues' }}
        </div>
      </template>
    </draggable>
  </div>
</template>
