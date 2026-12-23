import { useTrips } from '@/context/tripContext'
import { birdsQuery, reserveBirdsQuery } from '@/helpers/api/queryHelper'
import { Collected } from '@/helpers/game/findHelper'
import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'

/** Everything they've found, and what counts at one reserve. Undefined does for no reserve */
export function useCollected(reserveId: number | undefined): Collected {
  const { trips, photos, reserves } = useTrips()
  const { data: birds } = useQuery(birdsQuery())
  const { data: reserveBirds } = useQuery({ ...reserveBirdsQuery(reserveId ?? 0), enabled: reserveId !== undefined })

  return useMemo(() => ({
    trips,
    photos,
    regulars: reserveBirds?.isReady
      ? reserveBirds.birds.filter((bird) => bird.isRegular).map((bird) => bird.code)
      : reserves.find((reserve) => reserve.id === reserveId)?.regulars ?? [],
    sets: birds?.sets ?? [],
  }), [trips, photos, reserves, birds, reserveBirds, reserveId])
}
