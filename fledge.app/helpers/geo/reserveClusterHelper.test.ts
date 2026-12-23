import { MapBounds } from '@/interfaces/Map'
import { describe, expect, it } from 'vitest'
import { makeReserveIndex, reservesInRegion } from './reserveClusterHelper'

const reserve = (id: number, longitude: number, latitude: number) => ({ id, name: `Reserve ${id}`, county: 'Norfolk', longitude, latitude })

const uk: MapBounds = [-9, 49, 2, 61]
// Two about four miles apart, and one on the other side of the country
const index = makeReserveIndex([reserve(1, 1.6, 52.2), reserve(2, 1.6, 52.26), reserve(3, -4, 56)])

describe('reservesInRegion', () => {
  it('groups neighbours when zoomed out', () => {
    const { reserves, clusters } = reservesInRegion(index, { bounds: uk, zoom: 5.7 })

    expect(reserves.map((item) => item.id)).toEqual([3])
    expect(clusters).toHaveLength(1)
    expect(clusters[0].count).toBe(2)
  })

  it('separates them at the zoom it says it will', () => {
    const [cluster] = reservesInRegion(index, { bounds: uk, zoom: 5 }).clusters

    expect(reservesInRegion(index, { bounds: uk, zoom: cluster.expansionZoom - 1 }).clusters).toHaveLength(1)
    expect(reservesInRegion(index, { bounds: uk, zoom: cluster.expansionZoom }).clusters).toHaveLength(0)
  })

  it('leaves out what is off the map', () => {
    const { reserves, clusters } = reservesInRegion(index, { bounds: [-5, 55, -3, 57], zoom: 7 })

    expect(reserves.map((item) => item.id)).toEqual([3])
    expect(clusters).toEqual([])
  })
})
