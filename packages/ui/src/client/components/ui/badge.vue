<script setup lang="ts">
import { computed } from 'vue'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const badgeVariants = cva(
  'inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
  {
    variants: {
      variant: {
        default: 'border-transparent bg-indigo-600 text-zinc-50 shadow hover:bg-indigo-600/80',
        secondary: 'border-transparent bg-zinc-800 text-zinc-50 hover:bg-zinc-800/80',
        destructive: 'border-transparent bg-red-600 text-zinc-50 shadow hover:bg-red-600/80',
        success: 'border-transparent bg-emerald-600 text-zinc-50 shadow hover:bg-emerald-600/80',
        warning: 'border-transparent bg-amber-600 text-zinc-50 shadow hover:bg-amber-600/80',
        outline: 'border-zinc-700 text-zinc-300',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
)

type BadgeVariants = VariantProps<typeof badgeVariants>

const props = withDefaults(defineProps<{
  variant?: BadgeVariants['variant']
  class?: string
}>(), {
  variant: 'default',
})

const classes = computed(() => cn(badgeVariants({ variant: props.variant }), props.class))
</script>

<template>
  <div :class="classes">
    <slot />
  </div>
</template>
