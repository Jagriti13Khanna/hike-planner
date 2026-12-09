import { defineStore } from 'pinia'
import { ref } from 'vue'
import { readJson, writeJson } from '@/lib/storage'
import type { DayForecast, Hike } from '@/lib/types'
import { fetchForecasts } from '@/lib/weather'

const KEY = 'hike-planner:weather'
const FRESH_MS = 30 * 60 * 1000

interface Snapshot {
  fetchedAt: number
  byId: Record<string, DayForecast[]>
}

export const useWeatherStore = defineStore('weather', () => {
  // Start from the last saved snapshot so a reload (or no signal at the
  // trailhead) shows a forecast straight away instead of a spinner.
  const cached = readJson<Snapshot | null>(KEY, null)
  const byId = ref<Record<string, DayForecast[]>>(cached?.byId ?? {})
  const lastFetched = ref<number | null>(cached?.fetchedAt ?? null)
  const status = ref<'idle' | 'loading' | 'ready' | 'error'>(cached ? 'ready' : 'idle')
  /** True while what we show is the saved copy and the network let us down. */
  const fromCache = ref(false)
  let inFlight: Promise<void> | null = null

  /** One request for every hike; Open-Meteo accepts lists of coordinates. */
  function load(hikes: Hike[], force = false): Promise<void> {
    const fresh = lastFetched.value !== null && Date.now() - lastFetched.value < FRESH_MS
    if ((fresh && !force) || inFlight) return inFlight ?? Promise.resolve()
    if (!lastFetched.value) status.value = 'loading'
    inFlight = (async () => {
      try {
        const forecasts = await fetchForecasts(hikes)
        const next: Record<string, DayForecast[]> = {}
        hikes.forEach((h, i) => {
          const days = forecasts[i]
          if (days) next[h.id] = days
        })
        byId.value = next
        lastFetched.value = Date.now()
        fromCache.value = false
        status.value = 'ready'
        writeJson(KEY, { fetchedAt: lastFetched.value, byId: next } satisfies Snapshot)
      } catch {
        fromCache.value = lastFetched.value !== null
        status.value = 'error'
      } finally {
        inFlight = null
      }
    })()
    return inFlight
  }

  const forHike = (id: string): DayForecast[] | undefined => byId.value[id]

  return { byId, status, fromCache, lastFetched, load, forHike }
})
