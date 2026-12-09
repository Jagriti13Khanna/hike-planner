<script setup lang="ts">
import { computed } from 'vue'
import { AREAS } from '@/lib/filter-query'
import type { SortKey } from '@/lib/filter'
import type { Difficulty } from '@/lib/types'
import { useHikesStore } from '@/stores/hikes'
import AppIcon from './AppIcon.vue'

const store = useHikesStore()
const DIFFICULTIES: Difficulty[] = ['easy', 'moderate', 'hard']
const DISTANCES = [5, 8, 12] as const

const sortOptions: { value: SortKey; label: string }[] = [
  { value: 'name', label: 'Name' },
  { value: 'distance', label: 'Shortest first' },
  { value: 'elevation', label: 'Least climbing first' },
]

function toggle<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((x) => x !== value) : [...list, value]
}

const maxDistance = computed({
  get: () => (store.filters.maxDistanceKm === null ? '' : String(store.filters.maxDistanceKm)),
  set: (v: string) => (store.filters.maxDistanceKm = v ? Number(v) : null),
})
</script>

<template>
  <form class="filters" role="search" aria-label="Find a hike" @submit.prevent>
    <div class="search">
      <label for="q" class="visually-hidden">Search hikes</label>
      <AppIcon name="search" class="search-icon" />
      <input
        id="q"
        v-model="store.filters.query"
        type="search"
        placeholder="Search by name, area or feature (lake, falls…)"
        autocomplete="off"
        enterkeyhint="search"
      />
    </div>

    <div class="rows">
      <fieldset>
        <legend>Difficulty</legend>
        <div class="chips">
          <label v-for="d in DIFFICULTIES" :key="d" class="chip">
            <input
              type="checkbox"
              :checked="store.filters.difficulties.includes(d)"
              @change="store.filters.difficulties = toggle(store.filters.difficulties, d)"
            />
            <span>{{ d }}</span>
          </label>
        </div>
      </fieldset>

      <fieldset>
        <legend>Area</legend>
        <div class="chips">
          <label v-for="a in AREAS" :key="a" class="chip">
            <input
              type="checkbox"
              :checked="store.filters.areas.includes(a)"
              @change="store.filters.areas = toggle(store.filters.areas, a)"
            />
            <span>{{ a }}</span>
          </label>
        </div>
      </fieldset>

      <div class="selects">
        <div class="field">
          <label for="max">Distance</label>
          <select id="max" v-model="maxDistance">
            <option value="">Any length</option>
            <option v-for="d in DISTANCES" :key="d" :value="String(d)">Up to {{ d }} km</option>
          </select>
        </div>
        <div class="field">
          <label for="sort">Sort</label>
          <select id="sort" v-model="store.filters.sort">
            <option v-for="o in sortOptions" :key="o.value" :value="o.value">{{ o.label }}</option>
          </select>
        </div>
      </div>
    </div>
  </form>
</template>

<style scoped>
.filters {
  display: grid;
  gap: 16px;
}
.search {
  position: relative;
}
.search-icon {
  position: absolute;
  left: 14px;
  top: 50%;
  translate: 0 -50%;
  color: var(--muted);
  pointer-events: none;
}
.search input {
  width: 100%;
  min-height: 48px;
  padding: 0 16px 0 44px;
  border-radius: 999px;
  border: 1px solid var(--control-border);
  background: var(--surface);
  font-size: 1rem;
}
.search input::placeholder {
  color: var(--muted);
}
.rows {
  display: grid;
  gap: 14px;
}
fieldset {
  border: 0;
  margin: 0;
  padding: 0;
  min-width: 0;
}
legend,
.field label {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--muted);
  margin-bottom: 6px;
  padding: 0;
}
.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.chip {
  position: relative;
}
.chip input {
  position: absolute;
  opacity: 0;
  inset: 0;
  margin: 0;
  cursor: pointer;
}
.chip span {
  display: inline-flex;
  align-items: center;
  min-height: 40px;
  padding: 0 14px;
  border-radius: 999px;
  border: 1px solid var(--control-border);
  background: var(--surface);
  text-transform: capitalize;
  font-size: 0.925rem;
}
.chip input:checked + span {
  background: var(--brand);
  border-color: var(--brand);
  color: var(--brand-ink);
  font-weight: 600;
}
.chip input:checked + span::before {
  content: '✓';
  margin-right: 6px;
}
.chip input:focus-visible + span {
  outline: 3px solid var(--focus);
  outline-offset: 2px;
}
.chip:hover span {
  border-color: var(--brand);
}
.selects {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}
.field {
  display: grid;
  flex: 1 1 140px;
  min-width: 0;
}
select {
  min-height: 44px;
  padding: 0 12px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--control-border);
  background: var(--surface);
  width: 100%;
}
@media (min-width: 900px) {
  .rows {
    grid-template-columns: auto minmax(0, 1fr) minmax(0, 320px);
    align-items: start;
    gap: 24px;
  }
  .selects {
    flex-wrap: nowrap;
  }
  .field {
    flex: 1 1 0;
  }
}
</style>
