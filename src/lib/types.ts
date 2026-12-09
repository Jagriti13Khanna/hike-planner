export type Difficulty = 'easy' | 'moderate' | 'hard'

export type Area = 'Banff' | 'Lake Louise' | 'Canmore' | 'Kananaskis' | 'Waterton' | 'Jasper'

export interface Hike {
  id: string
  name: string
  area: Area
  distanceKm: number
  elevationGainM: number
  difficulty: Difficulty
  route: 'loop' | 'out-and-back'
  /** Rough moving time for a fit hiker, in hours. */
  estHours: number
  /** Summits and ridges where wind matters more. */
  exposed: boolean
  lat: number
  lng: number
  description: string
}

/** One day of forecast, already unpacked from Open-Meteo's column format. */
export interface DayForecast {
  date: string
  weatherCode: number
  tempMaxC: number
  tempMinC: number
  precipProbability: number
  precipMm: number
  windMaxKmh: number
  gustMaxKmh: number
  /** Hours of daylight, from sunrise to sunset. */
  daylightHours: number
}

export type Verdict = 'go' | 'caution' | 'no-go'

export interface DaySummary {
  verdict: Verdict
  headline: string
  reasons: string[]
}
