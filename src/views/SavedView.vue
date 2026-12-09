<script setup lang="ts">
import HikeCard from '@/components/HikeCard.vue'
import WeatherNote from '@/components/WeatherNote.vue'
import { useSavedStore } from '@/stores/saved'

const saved = useSavedStore()
</script>

<template>
  <h1 tabindex="-1">My list</h1>
  <p class="muted lead">
    Hikes you've saved, with their latest forecast. The list and the last forecast work offline too, handy at a trailhead with no signal.
  </p>
  <WeatherNote />
  <ul v-if="saved.list.length" class="grid" role="list">
    <li v-for="hike in saved.list" :key="hike.id">
      <HikeCard :hike="hike" heading-level="h2" />
    </li>
  </ul>
  <div v-else class="empty card">
    <h2>Nothing saved yet</h2>
    <p>Tap the bookmark on any hike to keep it here.</p>
    <RouterLink to="/" class="btn btn-primary">Browse hikes</RouterLink>
  </div>
</template>

<style scoped>
h1 {
  font-size: clamp(1.75rem, 5vw, 2.4rem);
  letter-spacing: -0.02em;
  margin-top: 8px;
}
.lead {
  max-width: 56ch;
  margin: 8px 0 20px;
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
  gap: 8px;
  padding: 24px;
}
.empty h2 {
  font-size: 1.15rem;
}
.empty p {
  margin: 0 0 8px;
}
</style>
