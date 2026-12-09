<script setup lang="ts">
import type { Verdict } from '@/lib/types'

const props = defineProps<{ verdict: Verdict; text: string }>()
const symbol = { go: '✓', caution: '!', 'no-go': '✕' }[props.verdict]
</script>

<template>
  <span class="verdict" :class="props.verdict">
    <span class="sym" aria-hidden="true">{{ symbol }}</span>
    {{ props.text }}
  </span>
</template>

<style scoped>
.verdict {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 2px 10px 2px 4px;
  border-radius: 999px;
  font-size: 0.875rem;
  font-weight: 600;
  white-space: nowrap;
}
.sym {
  display: inline-grid;
  place-items: center;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  font-size: 0.75rem;
  color: var(--surface);
}
.go {
  color: var(--go);
  background: var(--go-bg);
}
.go .sym {
  background: var(--go);
}
.caution {
  color: var(--caution);
  background: var(--caution-bg);
}
.caution .sym {
  background: var(--caution);
}
.no-go {
  color: var(--nogo);
  background: var(--nogo-bg);
}
.no-go .sym {
  background: var(--nogo);
}
</style>
