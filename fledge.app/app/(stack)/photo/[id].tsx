import Button from '@/components/common/Button'
import DeleteButton from '@/components/common/DeleteButton'
import StateView from '@/components/common/StateView'
import Page from '@/components/layout/Page'
import PhotoFrame from '@/components/photos/PhotoFrame'
import { useTrips } from '@/context/tripContext'
import { queryErrorMessage } from '@/helpers/api/apiError'
import { formatDate } from '@/helpers/ui/dateHelper'
import { useNames } from '@/hooks/ui/useNames'
import { useLocalSearchParams, useRouter } from 'expo-router'

export default function PhotoScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const router = useRouter()
  const { trips, photos, isComplete, error, retry, removePhoto } = useTrips()
  const { birdName, reserveName } = useNames()
  const photo = photos.find((existing) => existing.id === id)
  const trip = trips.find((existing) => existing.id === photo?.tripId)

  if (photo === undefined || trip === undefined) {
    return (
      <Page title="Photo" kind="stack">
        {isComplete && <StateView kind="empty" title="This photo isn't here" message="It may have been deleted." />}
        {!isComplete && (error ? <StateView kind="error" message={queryErrorMessage(error)} onRetry={retry} /> : <StateView kind="loading" />)}
      </Page>
    )
  }

  const remove = () => {
    // Away first, so this page isn't left saying that it's gone
    if (router.canGoBack()) {
      router.back()
    } else {
      router.replace('/collection')
    }

    removePhoto(photo.id)
  }

  return (
    <Page title={birdName(photo.code)} subtitle={`${reserveName(trip.reserveId)}, ${formatDate(trip.startedAt)}`} kind="stack">
      <PhotoFrame uri={photo.source?.large} label={`Your photo of a ${birdName(photo.code)}`} />
      <Button label={`About ${birdName(photo.code)}`} onPress={() => router.push({ pathname: '/bird/[code]', params: { code: photo.code, reserve: trip.reserveId } })} />
      <Button label="See this trip" onPress={() => router.push({ pathname: '/trip/[id]', params: { id: trip.id } })} />
      <DeleteButton label="Delete photo" question="Delete this photo? You can't undo it. The bird stays on your trip." onDelete={remove} />
    </Page>
  )
}
