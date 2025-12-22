<script setup lang="ts">
import { computed } from 'vue'
import { Loader2, AlertCircle } from 'lucide-vue-next'
import KanbanColumn from '@/components/KanbanColumn.vue'
import { useBoard, type ProjectIssue } from '@/composables/useBoard'
import { useIssues } from '@/composables/useIssues'

const { issues, issuesByStatus, workflow, isLoading, error, refetch } = useBoard()
const { move, isMoving } = useIssues()

const columns = computed(() => {
  if (!workflow.value?.statuses) {
    return ['Backlog', 'Todo', 'In Progress', 'Review', 'Done', 'Blocked']
  }
  return Object.keys(workflow.value.statuses)
})

function handleIssueClick(issue: ProjectIssue) {
  console.log('Issue clicked:', issue.number)
}

function handleIssueMoved(issue: ProjectIssue, toStatus: string) {
  if (issue.status !== toStatus) {
    move({ number: issue.number, status: toStatus })
  }
}

function getIssuesForStatus(status: string): ProjectIssue[] {
  return issuesByStatus.value[status] || []
}
</script>

<template>
  <div class="h-full flex flex-col">
    <div v-if="isLoading" class="flex-1 flex items-center justify-center">
      <Loader2 class="w-8 h-8 animate-spin text-muted-foreground" />
    </div>

    <div v-else-if="error" class="flex-1 flex items-center justify-center">
      <div class="text-center">
        <AlertCircle class="w-8 h-8 text-destructive mx-auto mb-2" />
        <p class="text-muted-foreground">Failed to load board</p>
        <button @click="() => refetch()" class="mt-2 text-sm text-primary hover:underline">
          Try again
        </button>
      </div>
    </div>

    <div v-else class="flex-1 overflow-x-auto p-4">
      <div class="flex gap-4 h-full min-w-max">
        <KanbanColumn
          v-for="status in columns"
          :key="status"
          :status="status"
          :issues="getIssuesForStatus(status)"
          @issue-click="handleIssueClick"
          @issue-moved="handleIssueMoved"
        />
      </div>
    </div>
  </div>
</template>
