<script setup lang="ts">
import { BarChart3 } from 'lucide-vue-next'
</script>

<template>
  <div class="space-y-6">
    <div class="flex items-center gap-3">
      <BarChart3 class="h-6 w-6 text-muted-foreground" />
      <h1 class="text-2xl font-bold">Metrics</h1>
    </div>

    <div class="rounded-lg border bg-card p-8 text-center">
      <p class="text-muted-foreground">
        Velocity charts and burndown will be implemented here.
      </p>
    </div>
  </div>
</template>
