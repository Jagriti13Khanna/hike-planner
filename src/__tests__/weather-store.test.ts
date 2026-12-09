import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import data from '@/data/hikes.json'
import type { Hike } from '@/lib/types'
import { useWeatherStore } from '@/stores/weather'

const hikes = (data as Hike[]).slice(0, 2)
const daily = {
  time: ['2026-12-09'],
  weather_code: [0],
  temperature_2m_max: [10],
  temperature_2m_min: [0],
  precipitation_probability_max: [0],
  precipitation_sum: [0],
  wind_speed_10m_max: [10],
  wind_gusts_10m_max: [20],
  daylight_duration: [30000],
}

describe('weather store', () => {
  beforeEach(() => {
    localStorage.clear()
    setActivePinia(createPinia())
  })
  afterEach(() => vi.unstubAllGlobals())

  it('loads every hike in one request and saves a copy for offline use', async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify([{ daily }, { daily }])))
    vi.stubGlobal('fetch', fetchMock)
    const store = useWeatherStore()
    await store.load(hikes)
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(store.status).toBe('ready')
    expect(store.forHike(hikes[0]!.id)).toHaveLength(1)
    expect(localStorage.getItem('hike-planner:weather')).toContain(hikes[1]!.id)
  })

  it('falls back to the saved copy when the network fails', async () => {
    localStorage.setItem(
      'hike-planner:weather',
      JSON.stringify({ fetchedAt: Date.now() - 2 * 60 * 60 * 1000, byId: { [hikes[0]!.id]: [{ date: '2026-12-09' }] } }),
    )
    vi.stubGlobal('fetch', vi.fn(async () => { throw new TypeError('offline') }))
    const store = useWeatherStore()
    expect(store.forHike(hikes[0]!.id)).toHaveLength(1) // shown before any request
    await store.load(hikes)
    expect(store.status).toBe('error')
    expect(store.fromCache).toBe(true)
    expect(store.forHike(hikes[0]!.id)).toHaveLength(1)
  })

  it('skips the request when the saved copy is still fresh', async () => {
    localStorage.setItem('hike-planner:weather', JSON.stringify({ fetchedAt: Date.now(), byId: {} }))
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    await useWeatherStore().load(hikes)
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
