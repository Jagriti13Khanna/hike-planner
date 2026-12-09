<script setup lang="ts">
import { computed } from 'vue'
import type { Hike } from '@/lib/types'
import { summarizeDay, upcomingDays } from '@/lib/weather'
import { useWeatherStore } from '@/stores/weather'
import AppIcon from './AppIcon.vue'
import DifficultyBadge from './DifficultyBadge.vue'
import SaveButton from './SaveButton.vue'
import VerdictBadge from './VerdictBadge.vue'

const props = defineProps<{ hike: Hike; headingLevel?: 'h2' | 'h3' }>()
const weather = useWeatherStore()

const today = computed(() => {
  const days = weather.forHike(props.hike.id)
  const day = days && upcomingDays(days)[0]
  return day ? { day, summary: summarizeDay(day, props.hike) } : null
})
</script>

<template>
  <article class="hike card">
    <div class="top">
      <p class="area"><AppIcon name="pin" :size="16" />{{ hike.area }}</p>
      <SaveButton :id="hike.id" :name="hike.name" compact class="save" />
    </div>
    <component :is="props.headingLevel ?? 'h3'" class="name">
      <RouterLink :to="{ name: 'hike', params: { id: hike.id } }" class="stretched">{{ hike.name }}</RouterLink>
    </component>
    <dl class="stats">
      <div><dt class="visually-hidden">Distance</dt><dd><AppIcon name="ruler" :size="16" />{{ hike.distanceKm }} km</dd></div>
      <div><dt class="visually-hidden">Elevation gain</dt><dd><AppIcon name="climb" :size="16" />{{ hike.elevationGainM }} m</dd></div>
      <div><dt class="visually-hidden">Time</dt><dd><AppIcon name="clock" :size="16" />~{{ hike.estHours }} h</dd></div>
    </dl>
    <div class="bottom">
      <DifficultyBadge :difficulty="hike.difficulty" />
      <span v-if="today" class="today">
        <span class="visually-hidden">Today:</span>
        <VerdictBadge :verdict="today.summary.verdict" :text="today.summary.headline" />
      </span>
      <span v-else-if="weather.status === 'loading'" class="muted small">Checking weather…</span>
    </div>
  </article>
</template>

<style scoped>
.hike {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 16px;
  transition: border-color 0.15s, transform 0.15s;
}
.hike:hover {
  border-color: var(--brand);
}
.hike:has(.stretched:focus-visible) {
  outline: 3px solid var(--focus);
  outline-offset: 2px;
}
.top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: -6px;
}
.area {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin: 0;
  color: var(--muted);
  font-size: 0.875rem;
}
.save {
  position: relative;
  z-index: 1;
  margin-right: -6px;
}
.name {
  font-size: 1.15rem;
}
.stretched {
  color: var(--text);
  text-decoration: none;
}
.stretched:focus-visible {
  outline: none;
}
.stretched::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: var(--radius);
}
.stretched:hover {
  text-decoration: underline;
}
.stats {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 16px;
  margin: 0;
  color: var(--muted);
  font-size: 0.925rem;
}
.stats dd {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin: 0;
}
.bottom {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  margin-top: auto;
  padding-top: 6px;
}
.small {
  font-size: 0.875rem;
}
</style>
