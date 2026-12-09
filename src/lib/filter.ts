import type { Area, Difficulty, Hike } from './types'

export type SortKey = 'name' | 'distance' | 'elevation'

export interface HikeFilters {
  query: string
  difficulties: Difficulty[]
  areas: Area[]
  /** Upper bound in km; null means no limit. */
  maxDistanceKm: number | null
  sort: SortKey
}

export const emptyFilters = (): HikeFilters => ({
  query: '',
  difficulties: [],
  areas: [],
  maxDistanceKm: null,
  sort: 'name',
})

/** Lower-case and strip accents so "lac" finds "Lac" and "e" finds "é". */
export function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()
}

function matchesQuery(hike: Hike, query: string): boolean {
  const words = normalize(query).split(/\s+/).filter(Boolean)
  if (words.length === 0) return true
  const haystack = normalize(`${hike.name} ${hike.area} ${hike.description}`)
  return words.every((w) => haystack.includes(w))
}

const sorters: Record<SortKey, (a: Hike, b: Hike) => number> = {
  name: (a, b) => a.name.localeCompare(b.name),
  distance: (a, b) => a.distanceKm - b.distanceKm || a.name.localeCompare(b.name),
  elevation: (a, b) => a.elevationGainM - b.elevationGainM || a.name.localeCompare(b.name),
}

/** Pure filter + sort. Empty lists mean "any". Never mutates the input. */
export function filterHikes(hikes: readonly Hike[], filters: HikeFilters): Hike[] {
  return hikes
    .filter((h) => filters.difficulties.length === 0 || filters.difficulties.includes(h.difficulty))
    .filter((h) => filters.areas.length === 0 || filters.areas.includes(h.area))
    .filter((h) => filters.maxDistanceKm === null || h.distanceKm <= filters.maxDistanceKm)
    .filter((h) => matchesQuery(h, filters.query))
    .sort(sorters[filters.sort])
}

export function activeFilterCount(filters: HikeFilters): number {
  return (
    filters.difficulties.length +
    filters.areas.length +
    (filters.maxDistanceKm === null ? 0 : 1) +
    (filters.query.trim() ? 1 : 0)
  )
}
