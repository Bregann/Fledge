import type { MapMarkerProps } from '@/components/map/MapMarker'
import { MapContext } from '@/components/map/mapContext'
import { Marker } from 'maplibre-gl'
import { useContext, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'

export default function MapMarker({ position: [longitude, latitude], anchorY, raised = false, children }: MapMarkerProps) {
  const map = useContext(MapContext)
  const [element] = useState(() => document.createElement('div'))

  useEffect(() => {
    if (!map) {
      return
    }

    const marker = new Marker({ element, anchor: 'top', offset: [0, -anchorY] }).setLngLat([longitude, latitude]).addTo(map)
    // MapLibre calls every marker a button named "Map marker"; what's inside says what it is
    element.removeAttribute('role')
    element.removeAttribute('aria-label')
    marker.getElement().style.zIndex = raised ? '1' : ''

    return () => {
      marker.remove()
    }
  }, [map, element, longitude, latitude, anchorY, raised])

  return createPortal(children, element)
}
