<script setup lang="ts">
import type { Difficulty } from '@/lib/types'

const props = defineProps<{ difficulty: Difficulty }>()
const level = { easy: 1, moderate: 2, hard: 3 }[props.difficulty]
</script>

<template>
  <!-- Dots repeat the text; meaning never depends on colour alone. -->
  <span class="difficulty" :class="props.difficulty">
    <span class="dots" aria-hidden="true">
      <span v-for="n in 3" :key="n" class="dot" :class="{ on: n <= level }" />
    </span>
    {{ props.difficulty }}
  </span>
</template>

<style scoped>
.difficulty {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.875rem;
  font-weight: 600;
  text-transform: capitalize;
}
.dots {
  display: inline-flex;
  gap: 3px;
}
.dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  border: 1.5px solid currentColor;
}
.dot.on {
  background: currentColor;
}
</style>
