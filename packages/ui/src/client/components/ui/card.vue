<script setup lang="ts">
import { cn } from '@/lib/utils'

defineProps<{
  class?: string
}>()
</script>

<template>
  <div :class="cn('rounded-xl border border-zinc-800 bg-zinc-900 text-zinc-50 shadow', $props.class)">
    <slot />
  </div>
</template>
