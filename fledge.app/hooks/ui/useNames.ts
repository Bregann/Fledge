import { birdsQuery, reservesQuery } from '@/helpers/api/queryHelper'
import { nameFromCode } from '@/helpers/ui/birdNameHelper'
import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'

/** Trips only hold a bird's code and a reserve's id, so this looks up what they're called */
export function useNames() {
  const { data: birds } = useQuery(birdsQuery())
  const { data: reserves } = useQuery(reservesQuery())

  return useMemo(() => {
    const birdNames = new Map(birds?.birds.map((bird) => [bird.code, bird.name]))
    const reserveNames = new Map(reserves?.reserves.map((reserve) => [reserve.id, reserve.name]))

    return {
      birdName: (code: string) => birdNames.get(code) ?? nameFromCode(code),
      reserveName: (id: number) => reserveNames.get(id) ?? 'A reserve',
    }
  }, [birds, reserves])
}
