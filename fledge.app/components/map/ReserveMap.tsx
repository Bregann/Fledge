import ClusterPin from '@/components/map/ClusterPin'
import MapCanvas from '@/components/map/MapCanvas'
import MapMarker from '@/components/map/MapMarker'
import PositionDot from '@/components/map/PositionDot'
import ReservePin from '@/components/map/ReservePin'
import { makeReserveIndex, reservesInRegion } from '@/helpers/geo/reserveClusterHelper'
import { CollectionProgress } from '@/helpers/trips/collectionHelper'
import { LngLat, MapBoundary, MapBounds, MapFocus, MapRegion } from '@/interfaces/Map'
import { ReserveSummaryDto } from '@/interfaces/api/reserves/ReserveSummaryDto'
import { CLUSTER_SIZE, PIN_SIZE, POSITION_DOT_SIZE } from '@/styles/mapStyles'
import { useMemo, useState } from 'react'

interface ReserveMapProps {
  reserves: ReserveSummaryDto[]
  /** How far they've got at the reserves they've been to, by id */
  progress: ReadonlyMap<number, CollectionProgress>
  selectedId: number | null
  /** The selected reserve's, once it's loaded */
  boundary: MapBoundary | null
  /** Where they are, if they've shared it */
  position: LngLat | null
  focus: MapFocus | null
  onFocusChange: (_focus: MapFocus) => void
  onSelect: (_reserve: ReserveSummaryDto) => void
  /** A press on the map away from any pin */
  onPressMap: () => void
}

const UK_BOUNDS: MapBounds = [-8.2, 49.9, 1.8, 58.8]

export default function ReserveMap({ reserves, progress, selectedId, boundary, position, focus, onFocusChange, onSelect, onPressMap }: ReserveMapProps) {
  const [region, setRegion] = useState<MapRegion | null>(null)
  // The selected reserve is always drawn, never folded into a cluster
  const selected = reserves.find((reserve) => reserve.id === selectedId)
  const index = useMemo(() => makeReserveIndex(reserves.filter((reserve) => reserve.id !== selectedId)), [reserves, selectedId])
  const shown = useMemo(() => region && reservesInRegion(index, region), [index, region])
  const pins = [...(shown?.reserves ?? []), ...(selected ? [selected] : [])]

  return (
    <MapCanvas initialBounds={UK_BOUNDS} focus={focus} boundary={boundary} onRegionChange={setRegion} onPress={onPressMap}>
      {position && (
        <MapMarker id="position" position={position} anchorY={POSITION_DOT_SIZE / 2}><PositionDot /></MapMarker>
      )}
      {shown?.clusters.map((cluster) => {
        const zoomIn = () => onFocusChange({ center: [cluster.longitude, cluster.latitude], zoom: cluster.expansionZoom + 0.2 })

        return (
          <MapMarker key={`cluster-${cluster.id}`} id={`cluster-${cluster.id}`} position={[cluster.longitude, cluster.latitude]} anchorY={CLUSTER_SIZE / 2} onPress={zoomIn}>
            <ClusterPin count={cluster.count} onPress={zoomIn} />
          </MapMarker>
        )
      })}
      {pins.map((reserve) => {
        const select = () => onSelect(reserve)

        return (
          <MapMarker
            key={reserve.id}
            id={`reserve-${reserve.id}`}
            position={[reserve.longitude, reserve.latitude]}
            anchorY={PIN_SIZE / 2}
            raised={reserve.id === selectedId}
            onPress={select}
          >
            <ReservePin name={reserve.name} selected={reserve.id === selectedId} progress={progress.get(reserve.id)} onPress={select} />
          </MapMarker>
        )
      })}
    </MapCanvas>
  )
}
