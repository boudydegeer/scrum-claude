<script setup lang="ts">
import { computed } from 'vue'
import { DialogTitle } from 'radix-vue'
import { cn } from '@/lib/utils'

const props = defineProps<{
  class?: string
}>()

const titleClasses = computed(() =>
  cn('text-lg font-semibold leading-none tracking-tight text-zinc-50', props.class)
)
</script>

<template>
  <DialogTitle :class="titleClasses">
    <slot />
  </DialogTitle>
</template>
