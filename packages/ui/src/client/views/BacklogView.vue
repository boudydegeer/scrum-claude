<script setup lang="ts">
import { ref, computed } from 'vue'
import { Loader2, AlertCircle, Plus, ArrowUpDown, ArrowUp, ArrowDown, Minus } from 'lucide-vue-next'
import { Button, Badge, Checkbox } from '@/components/ui'
import { useBacklog, useIssues } from '@/composables/useIssues'
import { useSprints } from '@/composables/useSprints'
import { useIssueModal } from '@/composables/useIssueModal'
import { cn } from '@/lib/utils'
import type { ProjectIssue } from '@/composables/useBoard'

const { issues, isLoading, error, refetch } = useBacklog()
const { assignSprint } = useIssues()
const { sprints } = useSprints()
const { openCreate, openEdit } = useIssueModal()

// Sort state
type SortField = 'priority' | 'title' | 'estimate'
const sortField = ref<SortField>('priority')
const sortDirection = ref<'asc' | 'desc'>('desc')

const priorityOrder: Record<string, number> = {
  highest: 5, high: 4, medium: 3, low: 2, lowest: 1
}

const sortedIssues = computed(() => {
  const list = [...issues.value]
  list.sort((a, b) => {
    let cmp = 0
    switch (sortField.value) {
      case 'priority':
        cmp = (priorityOrder[a.priority || 'medium'] || 0) - (priorityOrder[b.priority || 'medium'] || 0)
        break
      case 'title':
        cmp = a.title.localeCompare(b.title)
        break
      case 'estimate':
        cmp = (a.estimate || 0) - (b.estimate || 0)
        break
    }
    return sortDirection.value === 'desc' ? -cmp : cmp
  })
  return list
})

// Selection
const selected = ref<Set<string>>(new Set())
const selectedSprint = ref<number | null>(null)

function toggleSelect(id: string) {
  if (selected.value.has(id)) {
    selected.value.delete(id)
  } else {
    selected.value.add(id)
  }
  selected.value = new Set(selected.value)
}

function toggleSelectAll() {
  if (selected.value.size === sortedIssues.value.length) {
    selected.value = new Set()
  } else {
    selected.value = new Set(sortedIssues.value.map(i => i.id))
  }
}

const allSelected = computed(() =>
  sortedIssues.value.length > 0 && selected.value.size === sortedIssues.value.length
)

function toggleSort(field: SortField) {
  if (sortField.value === field) {
    sortDirection.value = sortDirection.value === 'asc' ? 'desc' : 'asc'
  } else {
    sortField.value = field
    sortDirection.value = 'desc'
  }
}

async function handleBulkAssign() {
  if (selected.value.size === 0 || selectedSprint.value === null) return
  for (const id of selected.value) {
    const issue = issues.value.find(i => i.id === id)
    if (issue) {
      await assignSprint({ number: issue.number, sprint: selectedSprint.value })
    }
  }
  selected.value = new Set()
  selectedSprint.value = null
}

const priorityIcon = (p: string) => {
  if (p === 'highest' || p === 'high') return ArrowUp
  if (p === 'low' || p === 'lowest') return ArrowDown
  return Minus
}

const priorityColor = (p: string) => {
  const colors: Record<string, string> = {
    highest: 'text-red-500', high: 'text-orange-500',
    medium: 'text-yellow-500', low: 'text-blue-500', lowest: 'text-gray-500'
  }
  return colors[p] || 'text-gray-500'
}
</script>

<template>
  <div class="h-full flex flex-col">
    <!-- Header -->
    <div class="flex items-center justify-between px-6 py-4 border-b">
      <div>
        <h1 class="text-xl font-semibold">Backlog</h1>
        <p class="text-sm text-muted-foreground">{{ sortedIssues.length }} issues</p>
      </div>
      <Button @click="openCreate({ status: 'Backlog' })">
        <Plus class="w-4 h-4 mr-2" />New Issue
      </Button>
    </div>

    <!-- Bulk Actions -->
    <div v-if="selected.size > 0" class="flex items-center gap-4 px-6 py-3 bg-primary/10 border-b">
      <span class="text-sm">{{ selected.size }} selected</span>
      <select v-model="selectedSprint" class="h-8 px-2 rounded border bg-background text-sm">
        <option :value="null">Select sprint...</option>
        <option v-for="s in sprints" :key="s.number" :value="s.number">{{ s.name }}</option>
      </select>
      <Button size="sm" @click="handleBulkAssign" :disabled="!selectedSprint">Assign to Sprint</Button>
      <Button size="sm" variant="ghost" @click="selected = new Set()">Clear</Button>
    </div>

    <!-- Loading -->
    <div v-if="isLoading" class="flex-1 flex items-center justify-center">
      <Loader2 class="w-8 h-8 animate-spin text-muted-foreground" />
    </div>

    <!-- Error -->
    <div v-else-if="error" class="flex-1 flex items-center justify-center">
      <div class="text-center">
        <AlertCircle class="w-8 h-8 text-destructive mx-auto mb-2" />
        <p class="text-muted-foreground">Failed to load backlog</p>
        <button @click="() => refetch()" class="mt-2 text-sm text-primary hover:underline">Try again</button>
      </div>
    </div>

    <!-- Empty -->
    <div v-else-if="sortedIssues.length === 0" class="flex-1 flex items-center justify-center">
      <div class="text-center">
        <p class="text-muted-foreground mb-4">Backlog is empty</p>
        <Button variant="outline" @click="openCreate({ status: 'Backlog' })">
          <Plus class="w-4 h-4 mr-2" />Create first issue
        </Button>
      </div>
    </div>

    <!-- Table -->
    <div v-else class="flex-1 overflow-auto">
      <table class="w-full">
        <thead class="sticky top-0 bg-background border-b">
          <tr>
            <th class="w-10 p-3"><Checkbox :checked="allSelected" @update:checked="toggleSelectAll" /></th>
            <th class="p-3 text-left text-sm font-medium text-muted-foreground">#</th>
            <th class="p-3 text-left text-sm font-medium text-muted-foreground cursor-pointer" @click="toggleSort('title')">
              <span class="flex items-center gap-1">Title <ArrowUpDown class="w-3 h-3" /></span>
            </th>
            <th class="p-3 text-left text-sm font-medium text-muted-foreground cursor-pointer" @click="toggleSort('priority')">
              <span class="flex items-center gap-1">Priority <ArrowUpDown class="w-3 h-3" /></span>
            </th>
            <th class="p-3 text-left text-sm font-medium text-muted-foreground cursor-pointer" @click="toggleSort('estimate')">
              <span class="flex items-center gap-1">Points <ArrowUpDown class="w-3 h-3" /></span>
            </th>
            <th class="p-3 text-left text-sm font-medium text-muted-foreground">Labels</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="issue in sortedIssues"
            :key="issue.id"
            class="border-b hover:bg-muted/50 cursor-pointer"
            @click="openEdit(issue)"
          >
            <td class="p-3" @click.stop><Checkbox :checked="selected.has(issue.id)" @update:checked="toggleSelect(issue.id)" /></td>
            <td class="p-3 text-sm text-muted-foreground font-mono">{{ issue.number }}</td>
            <td class="p-3 text-sm">{{ issue.title }}</td>
            <td class="p-3">
              <div class="flex items-center gap-1">
                <component :is="priorityIcon(issue.priority || 'medium')" :class="cn('w-4 h-4', priorityColor(issue.priority || 'medium'))" />
                <span class="text-xs text-muted-foreground capitalize">{{ issue.priority || 'medium' }}</span>
              </div>
            </td>
            <td class="p-3">
              <Badge v-if="issue.estimate" variant="secondary">{{ issue.estimate }}</Badge>
              <span v-else class="text-muted-foreground">-</span>
            </td>
            <td class="p-3">
              <div class="flex gap-1">
                <Badge v-for="label in (issue.labels || []).slice(0, 2)" :key="label" variant="outline" class="text-xs">{{ label }}</Badge>
                <span v-if="(issue.labels?.length || 0) > 2" class="text-xs text-muted-foreground">+{{ issue.labels!.length - 2 }}</span>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
