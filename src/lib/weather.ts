import type { DayForecast, DaySummary, Hike, Verdict } from './types'

/** WMO weather codes as used by Open-Meteo, grouped into plain words. */
export function describeWeatherCode(code: number): string {
  if (code === 0) return 'Clear'
  if (code <= 2) return 'Partly cloudy'
  if (code === 3) return 'Overcast'
  if (code === 45 || code === 48) return 'Fog'
  if (code >= 51 && code <= 57) return 'Drizzle'
  if (code >= 61 && code <= 67) return 'Rain'
  if (code >= 71 && code <= 77) return 'Snow'
  if (code >= 80 && code <= 82) return 'Rain showers'
  if (code === 85 || code === 86) return 'Snow showers'
  if (code >= 95) return 'Thunderstorms'
  return 'Mixed'
}

export const isThunder = (code: number) => code >= 95
export const isSnow = (code: number) => (code >= 71 && code <= 77) || code === 85 || code === 86

const rank: Record<Verdict, number> = { go: 0, caution: 1, 'no-go': 2 }

/**
 * Turn one day's forecast into a "good day to go?" answer.
 * Rules are deliberately simple and explainable; every flag adds a reason
 * so the person can see why, and the worst flag wins.
 */
export function summarizeDay(day: DayForecast, hike: Pick<Hike, 'exposed' | 'estHours'>): DaySummary {
  let verdict: Verdict = 'go'
  const reasons: string[] = []
  const flag = (level: Verdict, reason: string) => {
    if (rank[level] > rank[verdict]) verdict = level
    reasons.push(reason)
  }

  // Thunderstorms: no ridge or summit is worth it.
  if (isThunder(day.weatherCode)) flag('no-go', 'Thunderstorms in the forecast')

  // Rain and snow.
  if (day.precipProbability >= 70 || day.precipMm >= 10) {
    flag('no-go', `High chance of precipitation (${day.precipProbability}%, ${round(day.precipMm)} mm)`)
  } else if (day.precipProbability >= 40 || day.precipMm >= 2) {
    flag('caution', `Some precipitation likely (${day.precipProbability}%)`)
  }
  if (isSnow(day.weatherCode)) flag('caution', 'Snow expected; trails may be icy')

  // Wind, stricter on exposed summits and ridges.
  const gustLimit = hike.exposed ? 60 : 75
  const windCaution = hike.exposed ? 35 : 45
  if (day.gustMaxKmh >= gustLimit) {
    flag('no-go', `Strong gusts up to ${Math.round(day.gustMaxKmh)} km/h`)
  } else if (day.windMaxKmh >= windCaution || day.gustMaxKmh >= gustLimit - 20) {
    flag('caution', `Windy, gusts to ${Math.round(day.gustMaxKmh)} km/h`)
  }

  // Temperature.
  if (day.tempMaxC <= -15) flag('no-go', `Very cold, high of ${Math.round(day.tempMaxC)}°C`)
  else if (day.tempMaxC < 0) flag('caution', `Below freezing all day (high ${Math.round(day.tempMaxC)}°C)`)
  if (day.tempMaxC >= 30) flag('caution', `Hot, high of ${Math.round(day.tempMaxC)}°C; carry extra water`)

  // Daylight: leave at least an hour of buffer on top of moving time.
  if (day.daylightHours < hike.estHours + 1) {
    flag('caution', `Only ${round(day.daylightHours)} h of daylight for a ~${hike.estHours} h hike`)
  }

  const headline =
    verdict === 'go' ? 'Good day to go' : verdict === 'caution' ? 'Go prepared' : 'Better to wait'
  if (reasons.length === 0) reasons.push(`${describeWeatherCode(day.weatherCode)}, light wind`)

  return { verdict, headline, reasons }
}

/** First "go" day, or else the first "caution" day, from a forecast list. */
export function bestDay(
  days: DayForecast[],
  hike: Pick<Hike, 'exposed' | 'estHours'>,
): { day: DayForecast; summary: DaySummary } | null {
  let best: { day: DayForecast; summary: DaySummary } | null = null
  for (const day of days) {
    const summary = summarizeDay(day, hike)
    if (!best || rank[summary.verdict] < rank[best.summary.verdict]) best = { day, summary }
    if (summary.verdict === 'go') break
  }
  return best && best.summary.verdict !== 'no-go' ? best : null
}

const round = (n: number) => Math.round(n * 10) / 10

/* ---------- Open-Meteo ---------- */

export interface OpenMeteoDaily {
  time: string[]
  weather_code: number[]
  temperature_2m_max: number[]
  temperature_2m_min: number[]
  precipitation_probability_max: (number | null)[]
  precipitation_sum: number[]
  wind_speed_10m_max: number[]
  wind_gusts_10m_max: number[]
  daylight_duration: number[]
}

export interface OpenMeteoResponse {
  daily: OpenMeteoDaily
}

const DAILY_FIELDS = [
  'weather_code',
  'temperature_2m_max',
  'temperature_2m_min',
  'precipitation_probability_max',
  'precipitation_sum',
  'wind_speed_10m_max',
  'wind_gusts_10m_max',
  'daylight_duration',
].join(',')

export function forecastUrl(points: { lat: number; lng: number }[], days = 7): string {
  const params = new URLSearchParams({
    latitude: points.map((p) => p.lat).join(','),
    longitude: points.map((p) => p.lng).join(','),
    daily: DAILY_FIELDS,
    timezone: 'America/Edmonton',
    forecast_days: String(days),
  })
  return `https://api.open-meteo.com/v1/forecast?${params}`
}

/** Open-Meteo returns columns; turn them into one object per day. */
export function parseDaily(daily: OpenMeteoDaily): DayForecast[] {
  return daily.time.map((date, i) => ({
    date,
    weatherCode: daily.weather_code[i] ?? 0,
    tempMaxC: daily.temperature_2m_max[i] ?? 0,
    tempMinC: daily.temperature_2m_min[i] ?? 0,
    precipProbability: daily.precipitation_probability_max[i] ?? 0,
    precipMm: daily.precipitation_sum[i] ?? 0,
    windMaxKmh: daily.wind_speed_10m_max[i] ?? 0,
    gustMaxKmh: daily.wind_gusts_10m_max[i] ?? 0,
    daylightHours: (daily.daylight_duration[i] ?? 0) / 3600,
  }))
}

/**
 * Fetch forecasts for many points in one request. Open-Meteo returns a single
 * object for one point and an array for several, so normalise to an array.
 */
export async function fetchForecasts(
  points: { lat: number; lng: number }[],
  fetchImpl: typeof fetch = fetch,
): Promise<DayForecast[][]> {
  if (points.length === 0) return []
  const res = await fetchImpl(forecastUrl(points), { signal: AbortSignal.timeout(20_000) })
  if (!res.ok) throw new Error(`Weather service returned ${res.status}`)
  const body = (await res.json()) as OpenMeteoResponse | OpenMeteoResponse[]
  const list = Array.isArray(body) ? body : [body]
  return list.map((r) => parseDaily(r.daily))
}

/** Today's date in Alberta as YYYY-MM-DD, matching Open-Meteo's `time` values. */
export function albertaToday(now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Edmonton' }).format(now)
}

/** Drop days that have already passed (matters when showing an offline copy). */
export function upcomingDays(days: DayForecast[], today = albertaToday()): DayForecast[] {
  return days.filter((d) => d.date >= today)
}

export function formatDay(date: string, today = albertaToday()): string {
  if (date === today) return 'Today'
  const d = new Date(`${date}T12:00:00`)
  const t = new Date(`${today}T12:00:00`)
  if (Math.round((d.getTime() - t.getTime()) / 86_400_000) === 1) return 'Tomorrow'
  return d.toLocaleDateString('en-CA', { weekday: 'short', month: 'short', day: 'numeric' })
}
