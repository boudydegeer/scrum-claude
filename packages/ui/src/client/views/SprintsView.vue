<script setup lang="ts">
import { ref, computed } from 'vue'
import { Zap, Plus, Filter, TrendingUp, Loader2 } from 'lucide-vue-next'
import { Button, Badge, Card, CardHeader, CardTitle, CardContent } from '@/components/ui'
import { Select, type SelectOption } from '@/components/ui'
import SprintCard from '@/components/SprintCard.vue'
import CreateSprintModal from '@/components/CreateSprintModal.vue'
import { useSprints, useSprint, type Sprint } from '@/composables/useSprints'
import { useRouter } from 'vue-router'
import { toast } from 'vue-sonner'

const router = useRouter()

const {
  sprints,
  activeSprint,
  plannedSprints,
  completedSprints,
  isLoading,
  error,
  update,
  isUpdating
} = useSprints()

// Filter state
type StatusFilter = 'all' | 'active' | 'planning' | 'completed'
const statusFilter = ref<StatusFilter>('all')

const filterOptions: SelectOption[] = [
  { value: 'all', label: 'All Sprints' },
  { value: 'active', label: 'Active' },
  { value: 'planning', label: 'Planning' },
  { value: 'completed', label: 'Completed' },
]

// Modal state
const isCreateModalOpen = ref(false)

// Filtered sprints
const filteredSprints = computed(() => {
  switch (statusFilter.value) {
    case 'active':
      return activeSprint.value ? [activeSprint.value] : []
    case 'planning':
      return plannedSprints.value
    case 'completed':
      return completedSprints.value
    default:
      // Show active first, then planning, then completed
      return [
        ...(activeSprint.value ? [activeSprint.value] : []),
        ...plannedSprints.value,
        ...completedSprints.value,
      ]
  }
})

// Mock issue counts per sprint (in production, this would come from the API)
const getIssueCount = (sprint: Sprint) => {
  // This is a placeholder - in production, you'd fetch actual issue counts
  // or include them in the sprint data from the backend
  const baseCount = sprint.velocity?.committed || Math.floor(Math.random() * 15) + 5
  const completed = sprint.velocity?.completed || Math.floor(baseCount * (sprint.status === 'completed' ? 1 : sprint.status === 'active' ? 0.5 : 0))
  const inProgress = sprint.status === 'active' ? Math.floor((baseCount - completed) * 0.4) : 0
  const todo = baseCount - completed - inProgress

  return {
    todo: Math.max(0, todo),
    inProgress: Math.max(0, inProgress),
    done: Math.max(0, completed),
    total: baseCount,
  }
}

// Calculate average velocity from completed sprints
const averageVelocity = computed(() => {
  const completed = completedSprints.value.filter(s => s.velocity)
  if (completed.length === 0) return null

  const totalVelocity = completed.reduce((sum, s) => sum + (s.velocity?.completed || 0), 0)
  return Math.round(totalVelocity / completed.length)
})

// Sprint actions
async function handleStartSprint(sprint: Sprint) {
  // Check if there's already an active sprint
  if (activeSprint.value) {
    toast.error('There is already an active sprint. Complete it before starting a new one.')
    return
  }

  try {
    update({ number: sprint.number, updates: { status: 'active' } })
    toast.success(`${sprint.name} has been started`)
  } catch (err) {
    toast.error('Failed to start sprint')
  }
}

async function handleCompleteSprint(sprint: Sprint) {
  try {
    update({ number: sprint.number, updates: { status: 'completed' } })
    toast.success(`${sprint.name} has been completed`)
  } catch (err) {
    toast.error('Failed to complete sprint')
  }
}

function handleViewSprint(sprint: Sprint) {
  // Navigate to kanban board filtered by this sprint
  router.push({ name: 'kanban', query: { sprint: sprint.number } })
}
</script>

<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-3">
        <Zap class="h-6 w-6 text-muted-foreground" />
        <h1 class="text-2xl font-bold">Sprints</h1>
        <Badge v-if="activeSprint" variant="default" class="ml-2">
          1 Active
        </Badge>
      </div>

      <div class="flex items-center gap-3">
        <!-- Filter -->
        <div class="flex items-center gap-2">
          <Filter class="w-4 h-4 text-muted-foreground" />
          <Select
            v-model="statusFilter"
            :options="filterOptions"
            placeholder="Filter by status"
            class="w-40"
          />
        </div>

        <!-- Create Sprint Button -->
        <Button @click="isCreateModalOpen = true">
          <Plus class="w-4 h-4 mr-2" />
          Create Sprint
        </Button>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="isLoading" class="flex items-center justify-center py-12">
      <Loader2 class="w-8 h-8 animate-spin text-muted-foreground" />
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="rounded-lg border border-destructive bg-destructive/10 p-6 text-center">
      <p class="text-destructive">Failed to load sprints. Please try again.</p>
    </div>

    <!-- Content -->
    <div v-else class="space-y-6">
      <!-- Velocity Chart Placeholder -->
      <Card v-if="completedSprints.length > 0" class="bg-muted/30">
        <CardHeader class="pb-2">
          <CardTitle class="text-sm font-medium flex items-center gap-2">
            <TrendingUp class="w-4 h-4" />
            Velocity Trend
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div class="h-32 flex items-center justify-center border border-dashed border-muted-foreground/30 rounded-lg">
            <div class="text-center">
              <p class="text-muted-foreground text-sm">Velocity Chart</p>
              <p v-if="averageVelocity" class="text-2xl font-bold mt-1">
                Avg: {{ averageVelocity }} pts/sprint
              </p>
              <p class="text-xs text-muted-foreground mt-1">
                Based on {{ completedSprints.length }} completed sprint(s)
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <!-- Empty State -->
      <div v-if="filteredSprints.length === 0" class="rounded-lg border bg-card p-8 text-center">
        <Zap class="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" />
        <h3 class="text-lg font-semibold mb-2">
          {{ statusFilter === 'all' ? 'No sprints yet' : `No ${statusFilter} sprints` }}
        </h3>
        <p class="text-muted-foreground mb-4">
          {{ statusFilter === 'all'
            ? 'Create your first sprint to start planning your work.'
            : `There are no sprints with status "${statusFilter}".`
          }}
        </p>
        <Button v-if="statusFilter === 'all'" @click="isCreateModalOpen = true">
          <Plus class="w-4 h-4 mr-2" />
          Create Sprint
        </Button>
      </div>

      <!-- Sprint Cards Grid -->
      <div v-else class="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <SprintCard
          v-for="sprint in filteredSprints"
          :key="sprint.number"
          :sprint="sprint"
          :issue-count="getIssueCount(sprint)"
          @start="handleStartSprint"
          @complete="handleCompleteSprint"
          @view="handleViewSprint"
        />
      </div>

      <!-- Summary Stats -->
      <div v-if="sprints.length > 0" class="grid grid-cols-3 gap-4">
        <Card>
          <CardContent class="pt-6">
            <div class="text-center">
              <p class="text-3xl font-bold">{{ plannedSprints.length }}</p>
              <p class="text-sm text-muted-foreground">Planned</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent class="pt-6">
            <div class="text-center">
              <p class="text-3xl font-bold text-primary">{{ activeSprint ? 1 : 0 }}</p>
              <p class="text-sm text-muted-foreground">Active</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent class="pt-6">
            <div class="text-center">
              <p class="text-3xl font-bold text-emerald-500">{{ completedSprints.length }}</p>
              <p class="text-sm text-muted-foreground">Completed</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>

    <!-- Create Sprint Modal -->
    <CreateSprintModal v-model:open="isCreateModalOpen" />
  </div>
</template>
