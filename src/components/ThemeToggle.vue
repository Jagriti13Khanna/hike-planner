<script setup lang="ts">
import { useTheme, type ThemeChoice } from '@/composables/useTheme'
import AppIcon from './AppIcon.vue'

const { theme } = useTheme()
const options: { value: ThemeChoice; label: string; icon: 'monitor' | 'sun' | 'moon' }[] = [
  { value: 'system', label: 'Match device', icon: 'monitor' },
  { value: 'light', label: 'Light', icon: 'sun' },
  { value: 'dark', label: 'Dark', icon: 'moon' },
]
</script>

<template>
  <div class="theme" role="radiogroup" aria-label="Colour theme">
    <label v-for="o in options" :key="o.value" :title="o.label">
      <input v-model="theme" type="radio" name="theme" :value="o.value" />
      <span><AppIcon :name="o.icon" :size="18" /><span class="visually-hidden">{{ o.label }}</span></span>
    </label>
  </div>
</template>

<style scoped>
.theme {
  display: inline-flex;
  padding: 3px;
  border-radius: 999px;
  border: 1px solid var(--control-border);
  background: var(--surface);
}
label {
  position: relative;
}
input {
  position: absolute;
  inset: 0;
  opacity: 0;
  margin: 0;
  cursor: pointer;
}
label > span {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  color: var(--muted);
}
input:checked + span {
  background: var(--surface-2);
  color: var(--text);
  box-shadow: inset 0 0 0 1px var(--border);
}
input:focus-visible + span {
  outline: 3px solid var(--focus);
  outline-offset: 1px;
}
</style>
