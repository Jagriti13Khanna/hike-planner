<script setup lang="ts">
// Small hand-drawn stroke icons; decorative unless a label is passed.
const props = defineProps<{ name: keyof typeof paths; size?: number; label?: string }>()
</script>

<script lang="ts">
const paths = {
  mountain: 'M3 20 9.5 8l4 7 2.5-4L21 20Z',
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14Zm5 12 4.5 4.5',
  bookmark: 'M6 3h12v18l-6-4.5L6 21Z',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
  moon: 'M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5Z',
  monitor: 'M3 4h18v12H3Zm5 16h8m-4-4v4',
  back: 'M15 5 8 12l7 7',
  ruler: 'M4 17 17 4l3 3L7 20Zm4-1-2-2m5-1-2-2m5-1-2-2',
  climb: 'M3 18 9 12l4 4 8-8m-5 0h5v5',
  clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 4v5l3 2',
  pin: 'M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Zm0-14a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Z',
  offline: 'M2 8.5a15 15 0 0 1 5-3M22 8.5A15 15 0 0 0 11 4.6M5 12a10 10 0 0 1 3-2m8.5 0a10 10 0 0 1 2.5 2M8.5 15.5a5 5 0 0 1 7 0M12 19h.01M3 3l18 18',
  refresh: 'M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7',
  loop: 'M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4m14-1v2a3 3 0 0 1-3 3H3',
  close: 'M6 6l12 12M18 6 6 18',
} as const
</script>

<template>
  <svg
    :width="props.size ?? 20"
    :height="props.size ?? 20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
    :role="props.label ? 'img' : undefined"
    :aria-label="props.label"
    :aria-hidden="props.label ? undefined : 'true'"
    focusable="false"
  >
    <path :d="paths[props.name]" />
  </svg>
</template>
