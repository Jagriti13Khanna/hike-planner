import { describe, expect, it } from 'vitest'
import data from '@/data/hikes.json'
import { activeFilterCount, emptyFilters, filterHikes, normalize, type HikeFilters } from '@/lib/filter'
import { filtersFromQuery, filtersToQuery } from '@/lib/filter-query'
import type { Hike } from '@/lib/types'

const hikes = data as Hike[]
const f = (over: Partial<HikeFilters>): HikeFilters => ({ ...emptyFilters(), ...over })
const names = (list: Hike[]) => list.map((h) => h.name)

describe('hike data', () => {
  it('has unique ids and sane numbers', () => {
    expect(new Set(hikes.map((h) => h.id)).size).toBe(hikes.length)
    for (const h of hikes) {
      expect(h.distanceKm).toBeGreaterThan(0)
      expect(h.lat).toBeGreaterThan(48.9)
      expect(h.lat).toBeLessThan(53.5)
      expect(h.lng).toBeLessThan(-113)
    }
  })
})

describe('filterHikes', () => {
  it('returns everything, sorted by name, with no filters', () => {
    const out = filterHikes(hikes, emptyFilters())
    expect(out).toHaveLength(hikes.length)
    expect(names(out)).toEqual([...names(hikes)].sort((a, b) => a.localeCompare(b)))
  })

  it('does not mutate the input array', () => {
    const copy = [...hikes]
    filterHikes(hikes, f({ sort: 'distance' }))
    expect(hikes).toEqual(copy)
  })

  it('filters by one or more difficulties', () => {
    expect(filterHikes(hikes, f({ difficulties: ['easy'] })).every((h) => h.difficulty === 'easy')).toBe(true)
    const both = filterHikes(hikes, f({ difficulties: ['easy', 'hard'] }))
    expect(both.some((h) => h.difficulty === 'moderate')).toBe(false)
    expect(both.length).toBe(hikes.filter((h) => h.difficulty !== 'moderate').length)
  })

  it('filters by area', () => {
    const out = filterHikes(hikes, f({ areas: ['Canmore'] }))
    expect(names(out)).toEqual(['Grassi Lakes', 'Ha Ling Peak'])
  })

  it('treats max distance as inclusive', () => {
    const out = filterHikes(hikes, f({ maxDistanceKm: 4.5 }))
    expect(out.every((h) => h.distanceKm <= 4.5)).toBe(true)
    expect(names(out)).toContain('Valley of the Five Lakes') // exactly 4.5 km
  })

  it('combines filters with AND', () => {
    const out = filterHikes(hikes, f({ areas: ['Kananaskis'], difficulties: ['hard'] }))
    expect(names(out)).toEqual(['Mount Yamnuska', 'Prairie Mountain'])
  })

  it('searches name, area and description, ignoring case, accents and word order', () => {
    expect(names(filterHikes(hikes, f({ query: 'YAMNUSKA' })))).toEqual(['Mount Yamnuska'])
    expect(names(filterHikes(hikes, f({ query: 'tea house' })))).toContain('Lake Agnes Tea House')
    expect(filterHikes(hikes, f({ query: 'waterton' }))).toHaveLength(1)
    expect(names(filterHikes(hikes, f({ query: 'falls troll' })))).toEqual(['Troll Falls'])
    expect(filterHikes(hikes, f({ query: 'zzz no match' }))).toEqual([])
  })

  it('sorts by distance and elevation', () => {
    const byDist = filterHikes(hikes, f({ sort: 'distance' }))
    expect(byDist[0]!.name).toBe('Troll Falls')
    const gains = filterHikes(hikes, f({ sort: 'elevation' })).map((h) => h.elevationGainM)
    expect(gains).toEqual([...gains].sort((a, b) => a - b))
  })

  it('normalize strips accents and case', () => {
    expect(normalize('  Café BANFF ')).toBe('cafe banff')
  })

  it('counts active filters', () => {
    expect(activeFilterCount(emptyFilters())).toBe(0)
    expect(activeFilterCount(f({ query: ' ', areas: ['Banff'], difficulties: ['easy', 'hard'], maxDistanceKm: 8 }))).toBe(4)
  })
})

describe('filters <-> URL query', () => {
  it('round-trips', () => {
    const filters = f({ query: 'lake', difficulties: ['easy', 'moderate'], areas: ['Lake Louise'], maxDistanceKm: 8, sort: 'distance' })
    const q = filtersToQuery(filters) as Record<string, string>
    expect(filtersFromQuery(q)).toEqual(filters)
  })

  it('keeps default values out of the URL', () => {
    expect(filtersToQuery(emptyFilters())).toEqual({})
  })

  it('ignores unknown or broken values', () => {
    const out = filtersFromQuery({ difficulty: 'easy,extreme', area: 'Mars', max: 'abc', sort: 'random' })
    expect(out).toEqual(f({ difficulties: ['easy'] }))
  })
})
