<script setup lang="ts">
import { computed } from 'vue'
import { useHikesStore } from '@/stores/hikes'
import { useWeatherStore } from '@/stores/weather'
import AppIcon from './AppIcon.vue'

const weather = useWeatherStore()
const hikes = useHikesStore()

const when = computed(() =>
  weather.lastFetched
    ? new Date(weather.lastFetched).toLocaleString('en-CA', { weekday: 'short', hour: 'numeric', minute: '2-digit' })
    : null,
)
</script>

<template>
  <div v-if="weather.status === 'error'" class="note" role="status">
    <p v-if="weather.fromCache && when">
      Couldn't reach the weather service. Showing the forecast saved {{ when }} for hikes on your list.
    </p>
    <p v-else>Couldn't reach the weather service, so forecasts aren't shown right now.</p>
    <button type="button" class="btn" @click="weather.load(hikes.all, true)">
      <AppIcon name="refresh" :size="18" />Try again
    </button>
  </div>
</template>

<style scoped>
.note {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 16px;
  margin-block: 16px;
  padding: 12px 16px;
  border-radius: var(--radius);
  background: var(--caution-bg);
  color: var(--caution);
}
.note p {
  margin: 0;
  font-weight: 600;
}
</style>
