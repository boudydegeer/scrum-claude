<script setup lang="ts">
import { LayoutDashboard } from 'lucide-vue-next'
</script>

<template>
  <div class="space-y-6">
    <div class="flex items-center gap-3">
      <LayoutDashboard class="h-6 w-6 text-muted-foreground" />
      <h1 class="text-2xl font-bold">Kanban Board</h1>
    </div>

    <div class="rounded-lg border bg-card p-8 text-center">
      <p class="text-muted-foreground">
        Kanban board with drag & drop will be implemented here.
      </p>
    </div>
  </div>
</template>
