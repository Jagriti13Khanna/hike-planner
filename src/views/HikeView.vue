<script setup lang="ts">
import { computed, watchEffect } from 'vue'
import AppIcon from '@/components/AppIcon.vue'
import DifficultyBadge from '@/components/DifficultyBadge.vue'
import SaveButton from '@/components/SaveButton.vue'
import VerdictBadge from '@/components/VerdictBadge.vue'
import WeatherNote from '@/components/WeatherNote.vue'
import { bestDay, describeWeatherCode, formatDay, summarizeDay, upcomingDays } from '@/lib/weather'
import { useHikesStore } from '@/stores/hikes'
import { useWeatherStore } from '@/stores/weather'
import NotFoundView from './NotFoundView.vue'

const props = defineProps<{ id: string }>()
const hikes = useHikesStore()
const weather = useWeatherStore()

const hike = computed(() => hikes.byId(props.id))

watchEffect(() => {
  if (hike.value) document.title = `${hike.value.name} · Rockies Hike Planner`
})

const days = computed(() => {
  const h = hike.value
  const list = h ? upcomingDays(weather.forHike(h.id) ?? []) : []
  return h ? list.map((day) => ({ day, summary: summarizeDay(day, h) })) : []
})
const today = computed(() => days.value[0])
const best = computed(() => (hike.value ? bestDay(days.value.map((d) => d.day), hike.value) : null))

const mapUrl = computed(() =>
  hike.value
    ? `https://www.openstreetmap.org/?mlat=${hike.value.lat}&mlon=${hike.value.lng}#map=14/${hike.value.lat}/${hike.value.lng}`
    : '',
)
</script>

<template>
  <NotFoundView v-if="!hike" />
  <article v-else class="detail">
    <RouterLink to="/" class="back"><AppIcon name="back" :size="18" />All hikes</RouterLink>

    <header class="head">
      <p class="area"><AppIcon name="pin" :size="16" />{{ hike.area }}</p>
      <h1 tabindex="-1">{{ hike.name }}</h1>
      <div class="head-row">
        <DifficultyBadge :difficulty="hike.difficulty" />
        <SaveButton :id="hike.id" :name="hike.name" />
      </div>
    </header>

    <dl class="stats card">
      <div><dt>Distance</dt><dd>{{ hike.distanceKm }} km</dd></div>
      <div><dt>Elevation gain</dt><dd>{{ hike.elevationGainM }} m</dd></div>
      <div><dt>Time</dt><dd>~{{ hike.estHours }} h</dd></div>
      <div><dt>Route</dt><dd>{{ hike.route === 'loop' ? 'Loop' : 'Out and back' }}</dd></div>
    </dl>

    <p class="desc">{{ hike.description }}</p>
    <p><a :href="mapUrl" rel="noopener" target="_blank">Trailhead on OpenStreetMap<span class="visually-hidden"> (opens in a new tab)</span></a></p>

    <section aria-labelledby="go-title" class="go card">
      <h2 id="go-title">Good day to go?</h2>
      <WeatherNote />
      <template v-if="today">
        <div class="verdict-row">
          <VerdictBadge :verdict="today.summary.verdict" :text="`Today: ${today.summary.headline}`" />
        </div>
        <ul class="reasons">
          <li v-for="r in today.summary.reasons" :key="r">{{ r }}</li>
        </ul>
        <p v-if="today.summary.verdict !== 'go'" class="best">
          <template v-if="best && best.day.date === today.day.date">
            Nothing better in the forecast this week, so today is your best bet.
          </template>
          <template v-else-if="best">
            Best bet this week: <strong>{{ formatDay(best.day.date) }}</strong> ({{ best.summary.headline.toLowerCase() }}).
          </template>
          <template v-else>No clearly good day in the next week. Maybe pick a sheltered, lower trail.</template>
        </p>
      </template>
      <p v-else-if="weather.status === 'loading' || weather.status === 'idle'" class="muted">Loading the forecast…</p>
    </section>

    <section v-if="days.length" aria-labelledby="week-title" class="week">
      <h2 id="week-title">Next {{ days.length }} days</h2>
      <p class="muted small">Forecast for the trailhead area. Conditions higher up are usually colder and windier.</p>
      <ol class="days" role="list">
        <li v-for="{ day, summary } in days" :key="day.date" class="day card">
          <div class="day-head">
            <h3>{{ formatDay(day.date) }}</h3>
            <VerdictBadge :verdict="summary.verdict" :text="summary.headline" />
          </div>
          <p class="cond">{{ describeWeatherCode(day.weatherCode) }}</p>
          <dl class="day-stats">
            <div><dt>High / low</dt><dd>{{ Math.round(day.tempMaxC) }}° / {{ Math.round(day.tempMinC) }}°C</dd></div>
            <div><dt>Precip.</dt><dd>{{ day.precipProbability }}% · {{ day.precipMm.toFixed(1) }} mm</dd></div>
            <div><dt>Wind</dt><dd>{{ Math.round(day.windMaxKmh) }} km/h, gusts {{ Math.round(day.gustMaxKmh) }}</dd></div>
          </dl>
        </li>
      </ol>
    </section>

    <aside class="safety">
      <h2>Before you go</h2>
      <p>
        This is a planning aid, not a safety tool. Check official trail reports for closures, bear warnings and
        avalanche conditions, carry bear spray, and tell someone your plan.
      </p>
    </aside>
  </article>
</template>

<style scoped>
.detail {
  display: grid;
  gap: 20px;
  max-width: 760px;
}
.back {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  min-height: 44px;
  justify-self: start;
  font-weight: 600;
}
.head {
  display: grid;
  gap: 8px;
}
.area {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin: 0;
  color: var(--muted);
}
h1 {
  font-size: clamp(1.75rem, 5vw, 2.4rem);
  letter-spacing: -0.02em;
}
.head-row {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}
.stats {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1px;
  margin: 0;
  overflow: hidden;
  background: var(--border);
}
.stats > div {
  padding: 12px 16px;
  background: var(--surface);
}
dt {
  color: var(--muted);
  font-size: 0.825rem;
}
dd {
  margin: 0;
  font-weight: 700;
  font-size: 1.1rem;
}
@media (min-width: 600px) {
  .stats {
    grid-template-columns: repeat(4, 1fr);
  }
}
.desc {
  margin: 0;
  font-size: 1.05rem;
  max-width: 62ch;
}
.go {
  padding: 20px;
}
.go h2,
.week h2,
.safety h2 {
  font-size: 1.25rem;
}
.verdict-row {
  margin-top: 12px;
}
.verdict-row :deep(.verdict) {
  font-size: 1rem;
  padding-block: 4px;
}
.reasons {
  margin: 12px 0 0;
  padding-left: 20px;
}
.best {
  margin: 12px 0 0;
}
.small {
  font-size: 0.875rem;
  margin: 4px 0 12px;
}
.days {
  display: grid;
  gap: 10px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.day {
  padding: 14px 16px;
}
.day-head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}
.day h3 {
  font-size: 1rem;
}
.cond {
  margin: 4px 0 8px;
  color: var(--muted);
}
.day-stats {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 24px;
  margin: 0;
}
.day-stats dd {
  font-size: 0.95rem;
}
.safety {
  padding: 16px 20px;
  border-left: 4px solid var(--brand);
  background: var(--surface-2);
  border-radius: 0 var(--radius) var(--radius) 0;
}
.safety p {
  margin: 8px 0 0;
}
</style>
