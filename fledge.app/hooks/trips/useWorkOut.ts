import { TripDto } from '@/interfaces/api/trips/TripDto'
import { UnsureSightingDto } from '@/interfaces/api/trips/UnsureSightingDto'
import { useRouter } from 'expo-router'

/** Goes back to a bird they weren't sure of: straight to comparing if it was between two */
export function useWorkOut(trip: TripDto | undefined): (_unsure: UnsureSightingDto) => void {
  const router = useRouter()

  return ({ id, candidates }) => {
    if (trip === undefined) {
      return
    }

    const params = { reserve: trip.reserveId, trip: trip.id, unsure: id }

    if (candidates.length === 2) {
      router.push({ pathname: '/compare', params: { ...params, first: candidates[0], second: candidates[1] } })
    } else {
      router.push({ pathname: '/identify/[reserve]', params })
    }
  }
}
