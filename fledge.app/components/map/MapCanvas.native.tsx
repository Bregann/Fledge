import type { MapCanvasProps } from '@/components/map/MapCanvas'
import { useTheme } from '@/context/themeContext'
import { makeBoundaryPaint, makeMapStyle } from '@/helpers/ui/mapStyle'
import { Camera, CameraRef, GeoJSONSource, Layer, Map, ViewStateChangeEvent } from '@maplibre/maplibre-react-native'
import { useEffect, useMemo, useRef } from 'react'
import { NativeSyntheticEvent } from 'react-native'

const MOVE_DURATION = 600

export default function MapCanvas({ initialBounds, focus, boundary, interactive = true, onRegionChange, onPress, children }: MapCanvasProps) {
  const { theme } = useTheme()
  const cameraRef = useRef<CameraRef>(null)
  const mapStyle = useMemo(() => makeMapStyle(theme), [theme])
  const paint = useMemo(() => makeBoundaryPaint(theme), [theme])

  const reportRegion = ({ nativeEvent }: NativeSyntheticEvent<ViewStateChangeEvent>) =>
    onRegionChange?.({ bounds: nativeEvent.bounds, zoom: nativeEvent.zoom })

  useEffect(() => {
    if (!focus) {
      return
    }

    if ('bounds' in focus) {
      cameraRef.current?.fitBounds(focus.bounds, { padding: { top: 32, right: 32, bottom: 32, left: 32 }, duration: MOVE_DURATION })
    } else {
      cameraRef.current?.easeTo({ center: focus.center, zoom: focus.zoom, duration: MOVE_DURATION })
    }
  }, [focus])

  return (
    <Map
      style={{ flex: 1 }}
      mapStyle={mapStyle}
      // MapAttribution credits the data instead, the same on every platform
      attribution={false}
      logo={false}
      compass={false}
      touchRotate={false}
      touchPitch={false}
      dragPan={interactive}
      touchZoom={interactive}
      doubleTapZoom={interactive}
      doubleTapHoldZoom={interactive}
      onPress={onPress && (() => onPress())}
      onRegionDidChange={reportRegion}
    >
      <Camera ref={cameraRef} initialViewState={{ bounds: initialBounds, padding: { top: 24, right: 24, bottom: 24, left: 24 } }} />
      {boundary && (
        <GeoJSONSource id="boundary" data={{ type: 'Feature', properties: {}, geometry: { type: 'MultiPolygon', coordinates: boundary } }}>
          <Layer id="boundary-fill" type="fill" paint={paint.fill} />
          <Layer id="boundary-line" type="line" paint={paint.line} />
        </GeoJSONSource>
      )}
      {children}
    </Map>
  )
}
