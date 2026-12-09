import type { LocationQuery, LocationQueryRaw } from 'vue-router'
import { emptyFilters, type HikeFilters, type SortKey } from './filter'
import type { Area, Difficulty } from './types'

const DIFFICULTIES: Difficulty[] = ['easy', 'moderate', 'hard']
export const AREAS: Area[] = ['Banff', 'Lake Louise', 'Canmore', 'Kananaskis', 'Waterton', 'Jasper']
const SORTS: SortKey[] = ['name', 'distance', 'elevation']

const list = (v: LocationQuery[string] | undefined): string[] =>
  (Array.isArray(v) ? v : [v]).flatMap((s) => (s ? s.split(',') : []))

/** Read filters from the URL, ignoring anything unknown so old or edited links never break. */
export function filtersFromQuery(q: LocationQuery): HikeFilters {
  const f = emptyFilters()
  f.query = typeof q.q === 'string' ? q.q : ''
  f.difficulties = list(q.difficulty).filter((d): d is Difficulty => DIFFICULTIES.includes(d as Difficulty))
  f.areas = list(q.area).filter((a): a is Area => AREAS.includes(a as Area))
  const max = Number(q.max)
  f.maxDistanceKm = q.max && Number.isFinite(max) && max > 0 ? max : null
  f.sort = SORTS.includes(q.sort as SortKey) ? (q.sort as SortKey) : 'name'
  return f
}

/** Write only non-default values so the URL stays short. */
export function filtersToQuery(f: HikeFilters): LocationQueryRaw {
  const q: LocationQueryRaw = {}
  if (f.query.trim()) q.q = f.query.trim()
  if (f.difficulties.length) q.difficulty = f.difficulties.join(',')
  if (f.areas.length) q.area = f.areas.join(',')
  if (f.maxDistanceKm !== null) q.max = String(f.maxDistanceKm)
  if (f.sort !== 'name') q.sort = f.sort
  return q
}
