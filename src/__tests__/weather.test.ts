import { describe, expect, it, vi } from 'vitest'
import type { DayForecast } from '@/lib/types'
import {
  bestDay,
  describeWeatherCode,
  fetchForecasts,
  forecastUrl,
  formatDay,
  parseDaily,
  summarizeDay,
  upcomingDays,
} from '@/lib/weather'

const sheltered = { exposed: false, estHours: 3 }
const summit = { exposed: true, estHours: 5 }

const day = (over: Partial<DayForecast> = {}): DayForecast => ({
  date: '2026-07-15',
  weatherCode: 1,
  tempMaxC: 20,
  tempMinC: 8,
  precipProbability: 10,
  precipMm: 0,
  windMaxKmh: 15,
  gustMaxKmh: 25,
  daylightHours: 16,
  ...over,
})

describe('summarizeDay', () => {
  it('says go on a calm, dry summer day', () => {
    const s = summarizeDay(day(), sheltered)
    expect(s.verdict).toBe('go')
    expect(s.headline).toBe('Good day to go')
    expect(s.reasons).toEqual(['Partly cloudy, light wind'])
  })

  it('says no-go for thunderstorms', () => {
    expect(summarizeDay(day({ weatherCode: 95 }), sheltered).verdict).toBe('no-go')
  })

  it('grades precipitation by chance and amount', () => {
    expect(summarizeDay(day({ precipProbability: 50 }), sheltered).verdict).toBe('caution')
    expect(summarizeDay(day({ precipMm: 3 }), sheltered).verdict).toBe('caution')
    expect(summarizeDay(day({ precipProbability: 80 }), sheltered).verdict).toBe('no-go')
    expect(summarizeDay(day({ precipProbability: 20, precipMm: 12 }), sheltered).verdict).toBe('no-go')
  })

  it('is stricter about wind on exposed summits', () => {
    const windy = day({ windMaxKmh: 38, gustMaxKmh: 62 })
    expect(summarizeDay(windy, sheltered).verdict).toBe('caution')
    expect(summarizeDay(windy, summit).verdict).toBe('no-go')
  })

  it('flags a chinook-strength day as no-go anywhere', () => {
    const s = summarizeDay(day({ windMaxKmh: 78, gustMaxKmh: 128 }), sheltered)
    expect(s.verdict).toBe('no-go')
    expect(s.reasons[0]).toMatch(/128 km\/h/)
  })

  it('handles cold, heat and snow', () => {
    expect(summarizeDay(day({ tempMaxC: -5 }), sheltered).verdict).toBe('caution')
    expect(summarizeDay(day({ tempMaxC: -20 }), sheltered).verdict).toBe('no-go')
    expect(summarizeDay(day({ tempMaxC: 32 }), sheltered).verdict).toBe('caution')
    expect(summarizeDay(day({ weatherCode: 73 }), sheltered).reasons).toContain('Snow expected; trails may be icy')
  })

  it('warns when daylight is short for the hike length', () => {
    const winter = day({ daylightHours: 5.5 })
    expect(summarizeDay(winter, sheltered).verdict).toBe('go')
    expect(summarizeDay(winter, summit).verdict).toBe('caution')
  })

  it('keeps the worst verdict and lists every reason', () => {
    const s = summarizeDay(day({ weatherCode: 96, precipProbability: 50, tempMaxC: -3 }), sheltered)
    expect(s.verdict).toBe('no-go')
    expect(s.reasons).toHaveLength(3)
  })
})

describe('bestDay', () => {
  it('picks the first go day', () => {
    const days = [day({ date: 'a', weatherCode: 95 }), day({ date: 'b', precipProbability: 50 }), day({ date: 'c' }), day({ date: 'd' })]
    expect(bestDay(days, sheltered)?.day.date).toBe('c')
  })

  it('falls back to a caution day, and to null when every day is no-go', () => {
    expect(bestDay([day({ date: 'a', weatherCode: 95 }), day({ date: 'b', precipProbability: 50 })], sheltered)?.day.date).toBe('b')
    expect(bestDay([day({ weatherCode: 95 })], sheltered)).toBeNull()
    expect(bestDay([], sheltered)).toBeNull()
  })
})

describe('Open-Meteo helpers', () => {
  const daily = {
    time: ['2026-12-09', '2026-12-10'],
    weather_code: [3, 73],
    temperature_2m_max: [3, -1],
    temperature_2m_min: [-2.5, -6],
    precipitation_probability_max: [13, null],
    precipitation_sum: [0, 3.7],
    wind_speed_10m_max: [20, 30],
    wind_gusts_10m_max: [40, 50],
    daylight_duration: [28800, 28440],
  }

  it('turns columns into days', () => {
    const days = parseDaily(daily)
    expect(days).toHaveLength(2)
    expect(days[0]).toMatchObject({ date: '2026-12-09', weatherCode: 3, daylightHours: 8 })
    expect(days[1]!.precipProbability).toBe(0) // null becomes 0
  })

  it('builds one URL for many points', () => {
    const url = new URL(forecastUrl([{ lat: 51.1, lng: -115.1 }, { lat: 49, lng: -113.9 }]))
    expect(url.searchParams.get('latitude')).toBe('51.1,49')
    expect(url.searchParams.get('longitude')).toBe('-115.1,-113.9')
    expect(url.searchParams.get('timezone')).toBe('America/Edmonton')
  })

  it('accepts a single object or an array from the API', async () => {
    const one = vi.fn(async () => new Response(JSON.stringify({ daily })))
    expect(await fetchForecasts([{ lat: 1, lng: 1 }], one as unknown as typeof fetch)).toHaveLength(1)
    const many = vi.fn(async () => new Response(JSON.stringify([{ daily }, { daily }])))
    expect(await fetchForecasts([{ lat: 1, lng: 1 }, { lat: 2, lng: 2 }], many as unknown as typeof fetch)).toHaveLength(2)
  })

  it('throws on an HTTP error so the caller can fall back to the offline copy', async () => {
    const bad = vi.fn(async () => new Response('nope', { status: 503 }))
    await expect(fetchForecasts([{ lat: 1, lng: 1 }], bad as unknown as typeof fetch)).rejects.toThrow('503')
  })

  it('drops past days and labels near days', () => {
    expect(upcomingDays(parseDaily(daily), '2026-12-10').map((d) => d.date)).toEqual(['2026-12-10'])
    expect(formatDay('2026-12-09', '2026-12-09')).toBe('Today')
    expect(formatDay('2026-12-10', '2026-12-09')).toBe('Tomorrow')
    expect(formatDay('2026-12-12', '2026-12-09')).toMatch(/Sat/)
  })

  it('describes weather codes in plain words', () => {
    expect(describeWeatherCode(0)).toBe('Clear')
    expect(describeWeatherCode(75)).toBe('Snow')
    expect(describeWeatherCode(99)).toBe('Thunderstorms')
  })
})
