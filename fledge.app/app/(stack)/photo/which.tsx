import Button from '@/components/common/Button'
import StateView from '@/components/common/StateView'
import Page from '@/components/layout/Page'
import ChoosePhoto from '@/components/photos/ChoosePhoto'
import PhotoFrame from '@/components/photos/PhotoFrame'
import SuggestionPicker from '@/components/photos/SuggestionPicker'
import { useTheme } from '@/context/themeContext'
import { queryErrorMessage } from '@/helpers/api/apiError'
import { photoApi } from '@/helpers/api/photoApi'
import { photoPicker, readUpload } from '@/helpers/photos'
import { preparePhoto } from '@/helpers/photos/preparePhoto'
import { nothingNoticed } from '@/helpers/ui/identifyHelper'
import { currentMonth } from '@/helpers/ui/monthHelper'
import { notificationHelper } from '@/helpers/ui/notificationHelper'
import { useIdentifying } from '@/hooks/trips/useIdentifying'
import { useNames } from '@/hooks/ui/useNames'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { makePhotoStyles } from '@/styles/photoStyles'
import { useMutation } from '@tanstack/react-query'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { useState } from 'react'
import { ActivityIndicator, Text, View } from 'react-native'

const WHERE_IT_GOES = "To get suggestions, Fledge sends the photo to Claude, made by Anthropic, without your name or where it was taken. Fledge doesn't keep a copy unless you add it to a trip."

/** Leaves room to see the first suggestion next to it on a phone */
const PHOTO_HEIGHT = 300

export default function WhichBirdScreen() {
  const { reserve, trip: tripId, unsure: unsureId } = useLocalSearchParams<{ reserve?: string, trip?: string, unsure?: string }>()
  const styles = useThemedStyles(makePhotoStyles)
  const { theme } = useTheme()
  const router = useRouter()
  const { birdName, reserveName } = useNames()
  const { trip, unsure, pick, saveForLater } = useIdentifying(tripId, unsureId)
  const [uri, setUri] = useState<string | null>(null)
  const [chosen, setChosen] = useState<string | null>(null)
  const [isBusy, setIsBusy] = useState(false)
  const reserveId = reserve === undefined ? undefined : Number(reserve)
  const month = trip ? new Date(trip.startedAt).getMonth() : currentMonth()

  const { data, error, mutate, reset } = useMutation({
    mutationFn: async (photo: string) => photoApi.suggestBirds(reserveId, month, await readUpload(photo)),
    // It's always worth asking, even when the browser says it's offline: a failure can be shown and tried again
    networkMode: 'always',
  })

  const open = async (choose: () => Promise<string | null>) => {
    setIsBusy(true)

    try {
      const picked = await choose()

      if (picked !== null) {
        const photo = await preparePhoto(picked)
        setUri(photo)
        mutate(photo)
      }
    } catch {
      notificationHelper.error("Fledge can't open that file. Try a different photo")
    }

    setIsBusy(false)
  }

  const startAgain = () => {
    setUri(null)
    setChosen(null)
    reset()
  }

  const accept = async (code: string) => {
    if (trip === null || uri === null) {
      router.push({ pathname: '/bird/[code]', params: { code, reserve } })
      return
    }

    setIsBusy(true)
    await pick(code, uri)
  }

  // It's only opened from the questions
  const answerQuestions = () => (router.canGoBack() ? router.back() : router.replace('/identify'))

  if (uri === null) {
    return (
      <Page title="Which bird is this?" subtitle="Get suggestions from a photo" kind="stack">
        <ChoosePhoto hint={WHERE_IT_GOES} canTake={photoPicker.canTake} isOpening={isBusy} onTake={() => open(photoPicker.take)} onChoose={() => open(photoPicker.choose)} />
      </Page>
    )
  }

  const suggestions = data?.suggestions ?? []
  const hasSuggestions = suggestions.length > 0
  const button = trip ? `Add as ${chosen && birdName(chosen)}` : `About ${chosen && birdName(chosen)}`

  return (
    <Page
      title={hasSuggestions ? 'Which looks right?' : 'Which bird is this?'}
      subtitle={hasSuggestions ? `Checked against ${data?.birdCount} birds ${reserveId === undefined ? 'in the UK' : `at ${reserveName(reserveId)}`}` : undefined}
      kind="stack"
    >
      <PhotoFrame uri={uri} label="The photo you chose" tallest={PHOTO_HEIGHT} />
      {!data && !error && (
        <View style={styles.looking} role="status">
          <ActivityIndicator color={theme.colours.link} aria-hidden />
          <Text style={styles.hint}>Looking at your photo…</Text>
        </View>
      )}
      {error && <StateView kind="error" title="No suggestions this time" message={queryErrorMessage(error)} onRetry={() => mutate(uri)} />}
      {data && !hasSuggestions && <StateView kind="empty" title="No bird stood out" message="Try one where the bird is bigger or clearer, or crop it first." />}
      {hasSuggestions && (
        <>
          <SuggestionPicker suggestions={suggestions} birdName={birdName} chosen={chosen} onChoose={setChosen} />
          <Text style={styles.hint}>These are only suggestions, and they can all be wrong. Compare them with your photo before you choose.</Text>
          <Button label={chosen === null ? 'Choose the one that looks right' : button} variant="primary" size="large" disabled={chosen === null} loading={isBusy} onPress={() => chosen !== null && accept(chosen)} />
        </>
      )}
      <Button label={hasSuggestions ? 'None of these' : 'Answer some questions instead'} disabled={isBusy} onPress={answerQuestions} />
      {trip && hasSuggestions && (
        <Button label="Save for later, without the photo" disabled={isBusy} onPress={() => saveForLater(unsure ?? nothingNoticed, suggestions.map((suggestion) => suggestion.code))} />
      )}
      <Button label="Use a different photo" disabled={isBusy} onPress={startAgain} />
    </Page>
  )
}
