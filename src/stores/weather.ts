import { defineStore } from 'pinia'
import { ref } from 'vue'
import { readJson, writeJson } from '@/lib/storage'
import type { DayForecast, Hike } from '@/lib/types'
import { fetchForecasts } from '@/lib/weather'
import { useSavedStore } from './saved'

const KEY = 'hike-planner:weather'
const FRESH_MS = 30 * 60 * 1000

interface Entry {
  days: DayForecast[]
  fetchedAt: number
}

export const useWeatherStore = defineStore('weather', () => {
  const byId = ref<Record<string, Entry>>({})
  const status = ref<'idle' | 'loading' | 'ready' | 'error'>('idle')
  /** True when what we show came from the offline copy, not the network. */
  const fromCache = ref(false)
  const lastFetched = ref<number | null>(null)
  let inFlight: Promise<void> | null = null

  /** Only saved hikes are kept offline, so "My list" works on the trail with no signal. */
  function persistSaved() {
    const saved = useSavedStore()
    const keep: Record<string, Entry> = {}
    for (const id of saved.ids) if (byId.value[id]) keep[id] = byId.value[id]
    writeJson(KEY, keep)
  }

  function loadOffline() {
    const cached = readJson<Record<string, Entry>>(KEY, {})
    byId.value = { ...cached, ...byId.value }
    fromCache.value = Object.keys(cached).length > 0
    const times = Object.values(cached).map((e) => e.fetchedAt)
    lastFetched.value = times.length ? Math.min(...times) : null
  }

  /** One request for every hike; Open-Meteo accepts lists of coordinates. */
  async function load(hikes: Hike[], force = false) {
    if (!force && lastFetched.value && !fromCache.value && Date.now() - lastFetched.value < FRESH_MS) return
    if (inFlight) return inFlight
    status.value = 'loading'
    inFlight = (async () => {
      try {
        const forecasts = await fetchForecasts(hikes)
        const now = Date.now()
        const next: Record<string, Entry> = {}
        hikes.forEach((h, i) => {
          const days = forecasts[i]
          if (days) next[h.id] = { days, fetchedAt: now }
        })
        byId.value = next
        lastFetched.value = now
        fromCache.value = false
        status.value = 'ready'
        persistSaved()
      } catch {
        loadOffline()
        status.value = 'error'
      } finally {
        inFlight = null
      }
    })()
    return inFlight
  }

  const forHike = (id: string): DayForecast[] | undefined => byId.value[id]?.days

  return { byId, status, fromCache, lastFetched, load, forHike, persistSaved }
})
