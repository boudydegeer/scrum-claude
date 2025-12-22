<script setup lang="ts">
import { computed } from 'vue'
import { Wifi, WifiOff, Loader2 } from 'lucide-vue-next'
import { useScrumClaudeSocket } from '@/composables/useWebSocket'
import { cn } from '@/lib/utils'

const { status } = useScrumClaudeSocket()

const statusConfig = computed(() => {
  switch (status.value) {
    case 'connected':
      return {
        icon: Wifi,
        color: 'text-emerald-500',
        bgColor: 'bg-emerald-500/10',
        label: 'Connected',
      }
    case 'connecting':
      return {
        icon: Loader2,
        color: 'text-amber-500',
        bgColor: 'bg-amber-500/10',
        label: 'Connecting...',
        animate: true,
      }
    case 'disconnected':
    case 'error':
    default:
      return {
        icon: WifiOff,
        color: 'text-red-500',
        bgColor: 'bg-red-500/10',
        label: 'Disconnected',
      }
  }
})
</script>

<template>
  <div
    :class="cn(
      'flex items-center gap-2 px-2.5 py-1 rounded-full text-xs font-medium',
      statusConfig.bgColor,
      statusConfig.color
    )"
  >
    <component
      :is="statusConfig.icon"
      :class="cn('w-3.5 h-3.5', statusConfig.animate && 'animate-spin')"
    />
    <span class="hidden sm:inline">{{ statusConfig.label }}</span>
  </div>
</template>
