import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import data from '@/data/hikes.json'
import { activeFilterCount, emptyFilters, filterHikes, type HikeFilters } from '@/lib/filter'
import type { Hike } from '@/lib/types'

export const useHikesStore = defineStore('hikes', () => {
  const all = data as Hike[]
  const filters = ref<HikeFilters>(emptyFilters())

  const results = computed(() => filterHikes(all, filters.value))
  const activeCount = computed(() => activeFilterCount(filters.value))
  const byId = (id: string) => all.find((h) => h.id === id)

  function reset() {
    filters.value = emptyFilters()
  }

  return { all, filters, results, activeCount, byId, reset }
})
