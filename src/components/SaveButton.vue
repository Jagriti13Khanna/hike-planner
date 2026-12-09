<script setup lang="ts">
import { useSavedStore } from '@/stores/saved'
import AppIcon from './AppIcon.vue'

const props = defineProps<{ id: string; name: string; compact?: boolean }>()
const saved = useSavedStore()
</script>

<template>
  <button
    type="button"
    class="save"
    :class="{ compact: props.compact, on: saved.has(props.id) }"
    :aria-pressed="saved.has(props.id)"
    :aria-label="props.compact ? `Save ${props.name} to my list` : undefined"
    @click="saved.toggle(props.id)"
  >
    <AppIcon name="bookmark" />
    <span v-if="!props.compact">{{ saved.has(props.id) ? 'Saved to my list' : 'Save to my list' }}</span>
  </button>
</template>

<style scoped>
.save {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 44px;
  min-width: 44px;
  padding: 0 16px;
  border-radius: 999px;
  border: 1px solid var(--control-border);
  background: var(--surface);
  font-weight: 600;
  cursor: pointer;
}
.save.compact {
  padding: 0;
}
.save:hover {
  background: var(--surface-2);
}
.save.on {
  color: var(--brand);
  border-color: var(--brand);
}
.save.on :deep(path) {
  fill: currentColor;
}
</style>
