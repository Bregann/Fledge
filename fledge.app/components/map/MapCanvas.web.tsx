import StateView from '@/components/common/StateView'
import type { MapCanvasProps } from '@/components/map/MapCanvas'
import { MapContext } from '@/components/map/mapContext'
import { useTheme } from '@/context/themeContext'
import { hasWebGl } from '@/helpers/ui/webGlHelper'
import { makeBoundaryPaint, makeMapStyle } from '@/helpers/ui/mapStyle'
import type { FeatureCollection } from 'geojson'
import maplibregl, { Map as MapLibreMap, StyleSpecification } from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import { useEffect, useEffectEvent, useMemo, useRef, useState } from 'react'

export default function MapCanvas({ initialBounds, focus, boundary, interactive = true, onRegionChange, onPress, children }: MapCanvasProps) {
  const { theme } = useTheme()
  const containerRef = useRef<HTMLDivElement>(null)
  const [map, setMap] = useState<MapLibreMap | null>(null)
  const [supported] = useState(hasWebGl)

  // The boundary is part of the style, so MapLibre works out what changed and keeps it through a change of theme
  const mapStyle = useMemo<StyleSpecification>(() => {
    const style = makeMapStyle(theme) as StyleSpecification
    const paint = makeBoundaryPaint(theme)
    const data: FeatureCollection = {
      type: 'FeatureCollection',
      features: boundary ? [{ type: 'Feature', properties: {}, geometry: { type: 'MultiPolygon', coordinates: boundary } }] : [],
    }

    return {
      ...style,
      sources: { ...style.sources, boundary: { type: 'geojson', data } },
      layers: [
        ...style.layers,
        { id: 'boundary-fill', type: 'fill', source: 'boundary', paint: paint.fill },
        { id: 'boundary-line', type: 'line', source: 'boundary', paint: paint.line },
      ],
    }
  }, [theme, boundary])

  const reportRegion = useEffectEvent((shown: MapLibreMap) => {
    const bounds = shown.getBounds()
    onRegionChange?.({ bounds: [bounds.getWest(), bounds.getSouth(), bounds.getEast(), bounds.getNorth()], zoom: shown.getZoom() })
  })

  const pressed = useEffectEvent(() => onPress?.())

  const createMap = useEffectEvent((container: HTMLDivElement) => new maplibregl.Map({
    container,
    style: mapStyle,
    bounds: initialBounds,
    fitBoundsOptions: { padding: 24 },
    interactive,
    // MapAttribution credits the data instead, the same on every platform
    attributionControl: false,
    // North stays up, as on the phone app
    dragRotate: false,
    pitchWithRotate: false,
    touchPitch: false,
  }))

  useEffect(() => {
    if (!supported) {
      return
    }

    const created = createMap(containerRef.current!)
    created.touchZoomRotate.disableRotation()
    created.keyboard.disableRotation()
    created.on('moveend', () => reportRegion(created))
    created.on('click', (event) => {
      // Markers sit inside the map, so their clicks come through here too
      if (event.originalEvent.target === created.getCanvas()) {
        pressed()
      }
    })
    reportRegion(created)
    setMap(created)

    return () => {
      setMap(null)
      created.remove()
    }
  }, [supported])

  useEffect(() => {
    map?.setStyle(mapStyle)
  }, [map, mapStyle])

  useEffect(() => {
    if (!map || !focus) {
      return
    }

    if ('bounds' in focus) {
      map.fitBounds(focus.bounds, { padding: 32 })
    } else {
      map.flyTo({ center: focus.center, zoom: focus.zoom ?? map.getZoom() })
    }
  }, [map, focus])

  if (!supported) {
    return <StateView kind="empty" title="The map can't be shown" message="This browser doesn't have WebGL, or it's turned off." />
  }

  return (
    <div ref={containerRef} style={{ width: '100%', height: '100%' }}>
      {map && <MapContext.Provider value={map}>{children}</MapContext.Provider>}
    </div>
  )
}
