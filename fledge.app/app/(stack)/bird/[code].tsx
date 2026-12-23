import BirdDetails from '@/components/birds/BirdDetails'
import BirdMonths from '@/components/birds/BirdMonths'
import BirdSightings from '@/components/birds/BirdSightings'
import Button from '@/components/common/Button'
import StateView from '@/components/common/StateView'
import LookalikeList from '@/components/identify/LookalikeList'
import Page from '@/components/layout/Page'
import PhotoGrid from '@/components/photos/PhotoGrid'
import { useTrips } from '@/context/tripContext'
import { queryErrorMessage } from '@/helpers/api/apiError'
import { birdsQuery, reserveBirdsQuery, reserveQuery } from '@/helpers/api/queryHelper'
import { formatDate } from '@/helpers/ui/dateHelper'
import { findLookalikes } from '@/helpers/ui/lookalikeHelper'
import { useIdentifying } from '@/hooks/trips/useIdentifying'
import { useNames } from '@/hooks/ui/useNames'
import { useQuery } from '@tanstack/react-query'
import { useLocalSearchParams, useRouter } from 'expo-router'

export default function BirdScreen() {
  const router = useRouter()
  const { trips, photos } = useTrips()
  const { birdName, reserveName } = useNames()
  // The reserve it was opened from, if any, and the trip they're working it out for
  const { code, reserve: reserveParam, trip: tripId, unsure: unsureId } = useLocalSearchParams<{ code: string, reserve?: string, trip?: string, unsure?: string }>()
  const { trip, pick } = useIdentifying(tripId, unsureId)
  const reserveId = Number(reserveParam)
  const hasReserve = reserveId > 0

  const { data, error, isLoading, refetch } = useQuery(birdsQuery())
  const ownPhotos = photos.filter((photo) => photo.code === code)
  const bird = data?.birds.find((existing) => existing.code === code)
  const { data: reserve } = useQuery({ ...reserveQuery(reserveId), enabled: hasReserve })
  const { data: reserveBirds } = useQuery({ ...reserveBirdsQuery(reserveId), enabled: hasReserve })
  const atReserve = reserveBirds?.birds.find((existing) => existing.code === code)

  return (
    <Page title={birdName(code)} kind="stack">
      {isLoading && <StateView kind="loading" />}
      {error && !data && <StateView kind="error" message={queryErrorMessage(error)} onRetry={refetch} />}
      {data && !bird && <StateView kind="empty" title="That bird isn't in Fledge" />}
      {bird && <BirdDetails bird={bird} />}
      {bird && trip && <Button label="It was this one" variant="primary" size="large" onPress={() => pick(code)} />}
      {bird && (
        <LookalikeList
          title="Easily mixed up with"
          pairs={findLookalikes(data?.lookalikes ?? [], code)}
          birdName={birdName}
          onlySecond
          onSelect={(pair) => router.push({ pathname: '/compare', params: { first: pair.first, second: pair.second, reserve: reserveParam, trip: tripId, unsure: unsureId } })}
        />
      )}
      {bird && ownPhotos.length > 0 && (
        <PhotoGrid title="Your photos" photos={ownPhotos} caption={(photo) => formatDate(photo.addedAt)} onSelect={(photo) => router.push({ pathname: '/photo/[id]', params: { id: photo.id } })} />
      )}
      {bird && <BirdSightings code={code} trips={trips} photos={ownPhotos} reserveName={reserveName} onSelect={(trip) => router.push({ pathname: '/trip/[id]', params: { id: trip.id } })} />}
      {bird && reserve && atReserve && (
        <BirdMonths reserveName={reserve.name} monthlyFrequency={atReserve.monthlyFrequency} isSensitive={bird.isSensitive} />
      )}
    </Page>
  )
}
