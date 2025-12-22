<script setup lang="ts">
import { computed } from 'vue'
import { User, AlertCircle, CheckCircle2, Circle, ArrowUp, ArrowDown, Minus } from 'lucide-vue-next'
import { Badge } from '@/components/ui'
import { cn } from '@/lib/utils'
import type { ProjectIssue } from '@/composables/useBoard'

interface Props {
  issue: ProjectIssue
  dragging?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  dragging: false,
})

const emit = defineEmits<{
  click: [issue: ProjectIssue]
}>()

// Priority config
const priorityConfig: Record<string, { icon: typeof ArrowUp; color: string }> = {
  highest: { icon: ArrowUp, color: 'text-red-500' },
  high: { icon: ArrowUp, color: 'text-orange-500' },
  medium: { icon: Minus, color: 'text-yellow-500' },
  low: { icon: ArrowDown, color: 'text-blue-500' },
  lowest: { icon: ArrowDown, color: 'text-gray-500' },
}

const priorityInfo = computed(() => {
  const priority = props.issue.priority?.toLowerCase() || 'medium'
  return priorityConfig[priority] || priorityConfig.medium
})

// Get initials from assignee
const assigneeInitials = computed(() => {
  if (!props.issue.assignee) return null
  return props.issue.assignee.substring(0, 2).toUpperCase()
})

// Avatar color based on name
const avatarColor = computed(() => {
  if (!props.issue.assignee) return 'bg-muted'
  const colors = ['bg-indigo-600', 'bg-emerald-600', 'bg-amber-600', 'bg-rose-600', 'bg-cyan-600', 'bg-violet-600']
  const hash = props.issue.assignee.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)
  return colors[hash % colors.length]
})

// Labels (max 2)
const visibleLabels = computed(() => (props.issue.labels || []).slice(0, 2))
const remainingLabels = computed(() => Math.max(0, (props.issue.labels || []).length - 2))

const handleClick = () => emit('click', props.issue)
</script>

<template>
  <div
    @click="handleClick"
    :class="cn(
      'group relative bg-card border border-border rounded-lg p-3 cursor-pointer transition-all',
      'hover:border-primary/50 hover:shadow-md',
      dragging && 'opacity-50 rotate-1 scale-105 shadow-xl border-primary'
    )"
    tabindex="0"
    role="button"
  >
    <!-- Top: Number + Priority -->
    <div class="flex items-center justify-between mb-2">
      <span class="text-xs font-medium text-muted-foreground">#{{ issue.number }}</span>
      <component
        v-if="priorityInfo"
        :is="priorityInfo.icon"
        :class="cn('w-4 h-4', priorityInfo.color)"
      />
    </div>

    <!-- Title -->
    <h4 class="text-sm font-medium text-foreground line-clamp-2 mb-2">
      {{ issue.title }}
    </h4>

    <!-- Bottom: Labels + Estimate + Assignee -->
    <div class="flex items-center justify-between gap-2">
      <!-- Labels -->
      <div class="flex items-center gap-1 flex-1 min-w-0">
        <Badge
          v-for="label in visibleLabels"
          :key="label"
          variant="secondary"
          class="text-[10px] px-1.5 py-0 truncate max-w-[60px]"
        >
          {{ label }}
        </Badge>
        <span v-if="remainingLabels > 0" class="text-[10px] text-muted-foreground">
          +{{ remainingLabels }}
        </span>
      </div>

      <div class="flex items-center gap-2 shrink-0">
        <!-- Estimate -->
        <div
          v-if="issue.estimate"
          class="w-5 h-5 rounded-full bg-muted flex items-center justify-center"
          :title="`${issue.estimate} points`"
        >
          <span class="text-[10px] font-medium text-muted-foreground">{{ issue.estimate }}</span>
        </div>

        <!-- Assignee -->
        <div
          v-if="assigneeInitials"
          :class="cn('w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-medium text-white', avatarColor)"
          :title="issue.assignee"
        >
          {{ assigneeInitials }}
        </div>
        <div v-else class="w-5 h-5 rounded-full bg-muted flex items-center justify-center">
          <User class="w-3 h-3 text-muted-foreground" />
        </div>
      </div>
    </div>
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
