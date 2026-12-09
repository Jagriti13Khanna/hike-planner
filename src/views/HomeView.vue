<script setup lang="ts">
import { computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import FilterPanel from '@/components/FilterPanel.vue'
import HikeCard from '@/components/HikeCard.vue'
import WeatherNote from '@/components/WeatherNote.vue'
import { filtersFromQuery, filtersToQuery } from '@/lib/filter-query'
import { summarizeDay, upcomingDays } from '@/lib/weather'
import { useHikesStore } from '@/stores/hikes'
import { useWeatherStore } from '@/stores/weather'

const store = useHikesStore()
const weather = useWeatherStore()
const route = useRoute()
const router = useRouter()

// URL is the source of truth on load, so a filtered list can be bookmarked or shared.
store.filters = filtersFromQuery(route.query)
watch(
  () => store.filters,
  (f) => router.replace({ query: filtersToQuery(f) }),
  { deep: true },
)

const countText = computed(() => {
  const n = store.results.length
  return n === 1 ? '1 hike' : `${n} hikes`
})

const goodToday = computed(
  () =>
    store.all.filter((h) => {
      const day = upcomingDays(weather.forHike(h.id) ?? [])[0]
      return day && summarizeDay(day, h).verdict === 'go'
    }).length,
)
</script>

<template>
  <section class="hero" aria-labelledby="page-title">
    <h1 id="page-title" tabindex="-1">Where are you hiking this week?</h1>
    <p class="lead">
      {{ store.all.length }} well-loved trails across Banff, Kananaskis and beyond, each with a 7-day mountain forecast
      and a straight answer on whether it's a good day to go.
    </p>
    <p v-if="weather.status === 'ready' && goodToday > 0" class="pulse">
      <strong>{{ goodToday }}</strong> of {{ store.all.length }} look good today.
    </p>
    <p v-else-if="weather.status === 'ready'" class="pulse">
      Rough day in the mountains. Open a hike to find the best day this week.
    </p>
    <svg class="ridge" viewBox="0 0 600 80" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 80 L0 58 L70 30 L120 50 L190 12 L250 44 L300 26 L360 52 L430 8 L500 46 L560 30 L600 44 L600 80Z" fill="var(--ridge-1)" />
      <path d="M0 80 L0 66 L90 48 L160 62 L230 40 L320 66 L400 44 L470 64 L540 50 L600 62 L600 80Z" fill="var(--ridge-2)" />
    </svg>
  </section>

  <FilterPanel />
  <WeatherNote />

  <div class="results-head">
    <h2 class="count" aria-live="polite" aria-atomic="true">{{ countText }}</h2>
    <button v-if="store.activeCount" type="button" class="btn" @click="store.reset()">Clear filters</button>
  </div>

  <ul v-if="store.results.length" class="grid" role="list">
    <li v-for="hike in store.results" :key="hike.id">
      <HikeCard :hike="hike" />
    </li>
  </ul>
  <div v-else class="empty card">
    <p>No hikes match those filters.</p>
    <button type="button" class="btn btn-primary" @click="store.reset()">Show all hikes</button>
  </div>
</template>

<style scoped>
.hero {
  position: relative;
  margin: -20px calc(var(--space) * -1) 20px;
  padding: 28px var(--space) 64px;
  overflow: hidden;
}
h1 {
  font-size: clamp(1.75rem, 5vw, 2.6rem);
  letter-spacing: -0.02em;
  max-width: 18ch;
}
.lead {
  max-width: 56ch;
  margin: 12px 0 0;
  color: var(--muted);
  font-size: 1.05rem;
}
.pulse {
  margin: 12px 0 0;
  font-weight: 600;
}
.ridge {
  position: absolute;
  left: 0;
  bottom: 0;
  width: 100%;
  height: 56px;
}
.results-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin: 24px 0 12px;
  min-height: 44px;
}
.count {
  font-size: 1.1rem;
}
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 14px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.grid > li {
  display: grid;
}
.empty {
  display: grid;
  justify-items: start;
  gap: 12px;
  padding: 24px;
}
.empty p {
  margin: 0;
}
</style>
