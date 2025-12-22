<script setup lang="ts">
import { computed } from 'vue'
import { Calendar, Target, Play, CheckCircle2, Eye, Clock, AlertCircle } from 'lucide-vue-next'
import { Card, CardHeader, CardTitle, CardContent, CardFooter, Button, Badge } from '@/components/ui'
import { cn } from '@/lib/utils'
import type { Sprint } from '@/composables/useSprints'

interface IssueCount {
  todo: number
  inProgress: number
  done: number
  total: number
}

interface Props {
  sprint: Sprint
  issueCount?: IssueCount
}

const props = withDefaults(defineProps<Props>(), {
  issueCount: () => ({ todo: 0, inProgress: 0, done: 0, total: 0 })
})

const emit = defineEmits<{
  start: [sprint: Sprint]
  complete: [sprint: Sprint]
  view: [sprint: Sprint]
}>()

// Status badge config
const statusConfig: Record<string, { label: string; variant: 'default' | 'secondary' | 'outline'; icon: typeof Play }> = {
  planning: { label: 'Planning', variant: 'secondary', icon: Clock },
  active: { label: 'Active', variant: 'default', icon: Play },
  completed: { label: 'Completed', variant: 'outline', icon: CheckCircle2 },
}

const statusInfo = computed(() => statusConfig[props.sprint.status] || statusConfig.planning)

// Progress calculation
const progress = computed(() => {
  if (props.issueCount.total === 0) return 0
  return Math.round((props.issueCount.done / props.issueCount.total) * 100)
})

// Date formatting
const formatDate = (dateStr: string) => {
  const date = new Date(dateStr)
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

const dateRange = computed(() => {
  return `${formatDate(props.sprint.startDate)} - ${formatDate(props.sprint.endDate)}`
})

// Days remaining calculation
const daysRemaining = computed(() => {
  if (props.sprint.status === 'completed') return null
  const now = new Date()
  const end = new Date(props.sprint.endDate)
  const diff = Math.ceil((end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
  return diff
})

const isOverdue = computed(() => daysRemaining.value !== null && daysRemaining.value < 0)

// Action handlers
const handleStart = () => emit('start', props.sprint)
const handleComplete = () => emit('complete', props.sprint)
const handleView = () => emit('view', props.sprint)
</script>

<template>
  <Card class="hover:border-primary/50 transition-colors">
    <CardHeader class="pb-3">
      <div class="flex items-start justify-between gap-2">
        <div class="flex-1 min-w-0">
          <CardTitle class="text-lg truncate">{{ sprint.name }}</CardTitle>
          <div class="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
            <Calendar class="w-4 h-4" />
            <span>{{ dateRange }}</span>
          </div>
        </div>
        <Badge :variant="statusInfo.variant" class="shrink-0">
          <component :is="statusInfo.icon" class="w-3 h-3 mr-1" />
          {{ statusInfo.label }}
        </Badge>
      </div>
    </CardHeader>

    <CardContent class="space-y-4">
      <!-- Goal -->
      <div v-if="sprint.goal" class="flex items-start gap-2">
        <Target class="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
        <p class="text-sm text-muted-foreground line-clamp-2">{{ sprint.goal }}</p>
      </div>

      <!-- Progress Bar -->
      <div class="space-y-2">
        <div class="flex items-center justify-between text-sm">
          <span class="text-muted-foreground">Progress</span>
          <span class="font-medium">{{ progress }}%</span>
        </div>
        <div class="h-2 bg-muted rounded-full overflow-hidden">
          <div
            class="h-full bg-primary transition-all duration-300"
            :style="{ width: `${progress}%` }"
          />
        </div>
      </div>

      <!-- Issue counts by status -->
      <div class="grid grid-cols-3 gap-2 text-center">
        <div class="p-2 rounded-lg bg-muted/50">
          <div class="text-lg font-semibold text-muted-foreground">{{ issueCount.todo }}</div>
          <div class="text-xs text-muted-foreground">To Do</div>
        </div>
        <div class="p-2 rounded-lg bg-blue-500/10">
          <div class="text-lg font-semibold text-blue-500">{{ issueCount.inProgress }}</div>
          <div class="text-xs text-muted-foreground">In Progress</div>
        </div>
        <div class="p-2 rounded-lg bg-emerald-500/10">
          <div class="text-lg font-semibold text-emerald-500">{{ issueCount.done }}</div>
          <div class="text-xs text-muted-foreground">Done</div>
        </div>
      </div>

      <!-- Days remaining indicator -->
      <div
        v-if="sprint.status === 'active' && daysRemaining !== null"
        :class="cn(
          'flex items-center gap-2 text-sm',
          isOverdue ? 'text-destructive' : 'text-muted-foreground'
        )"
      >
        <AlertCircle v-if="isOverdue" class="w-4 h-4" />
        <Clock v-else class="w-4 h-4" />
        <span v-if="isOverdue">{{ Math.abs(daysRemaining) }} days overdue</span>
        <span v-else-if="daysRemaining === 0">Ends today</span>
        <span v-else-if="daysRemaining === 1">1 day remaining</span>
        <span v-else>{{ daysRemaining }} days remaining</span>
      </div>

      <!-- Velocity (if completed) -->
      <div
        v-if="sprint.status === 'completed' && sprint.velocity"
        class="flex items-center justify-between text-sm p-2 rounded-lg bg-muted/50"
      >
        <span class="text-muted-foreground">Velocity</span>
        <span class="font-medium">
          {{ sprint.velocity.completed }} / {{ sprint.velocity.committed }} pts
        </span>
      </div>
    </CardContent>

    <CardFooter class="pt-3 gap-2">
      <Button
        v-if="sprint.status === 'planning'"
        variant="default"
        size="sm"
        class="flex-1"
        @click="handleStart"
      >
        <Play class="w-4 h-4 mr-2" />
        Start Sprint
      </Button>
      <Button
        v-if="sprint.status === 'active'"
        variant="default"
        size="sm"
        class="flex-1"
        @click="handleComplete"
      >
        <CheckCircle2 class="w-4 h-4 mr-2" />
        Complete
      </Button>
      <Button
        variant="outline"
        size="sm"
        :class="sprint.status === 'completed' ? 'flex-1' : ''"
        @click="handleView"
      >
        <Eye class="w-4 h-4 mr-2" />
        View
      </Button>
    </CardFooter>
  </Card>
</template>

<style scoped>
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
