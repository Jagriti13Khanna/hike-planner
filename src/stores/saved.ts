import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import { readJson, writeJson } from '@/lib/storage'
import { useHikesStore } from './hikes'

const KEY = 'hike-planner:saved'

export const useSavedStore = defineStore('saved', () => {
  const ids = ref<string[]>(readJson<string[]>(KEY, []))
  const hikes = useHikesStore()

  // Drop ids for hikes that no longer exist in the data file.
  const list = computed(() => ids.value.map((id) => hikes.byId(id)).filter((h) => h !== undefined))
  const has = (id: string) => ids.value.includes(id)

  function toggle(id: string) {
    ids.value = has(id) ? ids.value.filter((x) => x !== id) : [...ids.value, id]
  }

  watch(ids, (v) => writeJson(KEY, v))

  return { ids, list, has, toggle }
})
