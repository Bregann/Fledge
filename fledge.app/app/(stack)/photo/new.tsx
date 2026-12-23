import Button from '@/components/common/Button'
import StateView from '@/components/common/StateView'
import Page from '@/components/layout/Page'
import ChoosePhoto from '@/components/photos/ChoosePhoto'
import PhotoBirdPicker from '@/components/photos/PhotoBirdPicker'
import PhotoFrame from '@/components/photos/PhotoFrame'
import { useTrips } from '@/context/tripContext'
import { birdsQuery } from '@/helpers/api/queryHelper'
import { photoPicker } from '@/helpers/photos'
import { preparePhoto } from '@/helpers/photos/preparePhoto'
import { notificationHelper } from '@/helpers/ui/notificationHelper'
import { useNames } from '@/hooks/ui/useNames'
import { useQuery } from '@tanstack/react-query'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { useState } from 'react'

export default function NewPhotoScreen() {
  // The bird is known already if they've just found it
  const { trip: tripId, bird } = useLocalSearchParams<{ trip: string, bird?: string }>()
  const router = useRouter()
  const { trips, isComplete, addPhoto } = useTrips()
  const { birdName, reserveName } = useNames()
  const { data: birds } = useQuery(birdsQuery())
  const [uri, setUri] = useState<string | null>(null)
  const [code, setCode] = useState<string | null>(bird ?? null)
  const [isBusy, setIsBusy] = useState(false)
  const trip = trips.find((existing) => existing.id === tripId)

  if (trip === undefined) {
    return (
      <Page title="Add a photo" kind="stack">
        {isComplete ? <StateView kind="empty" title="This trip isn't here" message="It may have been deleted." /> : <StateView kind="loading" />}
      </Page>
    )
  }

  const open = async (pick: () => Promise<string | null>) => {
    setIsBusy(true)

    try {
      const picked = await pick()

      if (picked !== null) {
        setUri(await preparePhoto(picked))
      }
    } catch {
      notificationHelper.error("Fledge can't open that file. Try a different photo")
    }

    setIsBusy(false)
  }

  const save = async () => {
    if (uri === null || code === null) {
      return
    }

    setIsBusy(true)

    try {
      await addPhoto(trip, code, uri)
      notificationHelper.success(`Photo of ${birdName(code)} added`)

      if (router.canGoBack()) {
        router.back()
      } else {
        router.replace({ pathname: '/trip/[id]', params: { id: trip.id } })
      }
    } catch {
      notificationHelper.error("This device couldn't keep that photo. It may be full")
      setIsBusy(false)
    }
  }

  const onTrip = trip.sightings.map((sighting) => ({ code: sighting.code, name: birdName(sighting.code), tip: '' }))

  return (
    <Page title="Add a photo" subtitle={`From your trip to ${reserveName(trip.reserveId)}`} kind="stack">
      {uri === null
        ? <ChoosePhoto canTake={photoPicker.canTake} isOpening={isBusy} onTake={() => open(photoPicker.take)} onChoose={() => open(photoPicker.choose)} />
        : (
          <>
            <PhotoFrame uri={uri} label="The photo you chose" />
            <PhotoBirdPicker onTrip={onTrip} birds={birds?.birds ?? []} chosen={code} onChoose={setCode} />
            <Button label={code === null ? 'Say which bird it is first' : `Add to ${birdName(code)}`} variant="primary" size="large" disabled={code === null} loading={isBusy} onPress={save} />
            <Button label="Use a different photo" disabled={isBusy} onPress={() => setUri(null)} />
          </>
        )}
    </Page>
  )
}
