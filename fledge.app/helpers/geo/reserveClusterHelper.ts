import { MapRegion } from '@/interfaces/Map'
import { ReserveSummaryDto } from '@/interfaces/api/reserves/ReserveSummaryDto'
import Supercluster from 'supercluster'

/** Reserves too close together to draw separately at this zoom */
export interface ReserveCluster {
  id: number
  count: number
  longitude: number
  latitude: number
  /** Zoomed in this far, it comes apart */
  expansionZoom: number
}

export type ReserveIndex = Supercluster<{ reserve: ReserveSummaryDto }>

// In pixels: a pin with its label is up to 96 wide
const CLUSTER_RADIUS = 72
const CLUSTER_MAX_ZOOM = 12

export const makeReserveIndex = (reserves: ReserveSummaryDto[]): ReserveIndex =>
  new Supercluster<{ reserve: ReserveSummaryDto }>({ radius: CLUSTER_RADIUS, maxZoom: CLUSTER_MAX_ZOOM }).load(reserves.map((reserve) => ({
    type: 'Feature',
    geometry: { type: 'Point', coordinates: [reserve.longitude, reserve.latitude] },
    properties: { reserve },
  })))

/** What to draw on the part of the map that's showing, and a little around it so pins don't pop in at the edges */
export const reservesInRegion = (index: ReserveIndex, { bounds: [west, south, east, north], zoom }: MapRegion) => {
  const marginX = (east - west) / 8
  const marginY = (north - south) / 8
  const reserves: ReserveSummaryDto[] = []
  const clusters: ReserveCluster[] = []

  index.getClusters([west - marginX, south - marginY, east + marginX, north + marginY], Math.floor(zoom)).forEach((feature) => {
    const { properties, geometry } = feature

    if ('reserve' in properties) {
      reserves.push(properties.reserve)
      return
    }

    const [longitude, latitude] = geometry.coordinates
    clusters.push({
      id: properties.cluster_id, count: properties.point_count, longitude, latitude, expansionZoom: index.getClusterExpansionZoom(properties.cluster_id),
    })
  })

  return { reserves, clusters }
}
