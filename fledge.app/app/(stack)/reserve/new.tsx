import Button from '@/components/common/Button'
import IconButton from '@/components/common/IconButton'
import StateView from '@/components/common/StateView'
import PlaceMap from '@/components/map/PlaceMap'
import AreaPicker from '@/components/reserves/AreaPicker'
import ReserveForm from '@/components/reserves/ReserveForm'
import ReserveStep from '@/components/reserves/ReserveStep'
import { useAuth } from '@/context/authContext'
import { queryErrorMessage } from '@/helpers/api/apiError'
import { reserveAreasQuery, reservesQuery } from '@/helpers/api/queryHelper'
import { reserveApi } from '@/helpers/api/reserveApi'
import { boundsOf, centreOf } from '@/helpers/geo/boundaryHelper'
import { AreaChoice, CIRCLE_RADIUS_KM, ReserveFields, boundaryOfChoice, findArea, likeliestArea, suggestFields } from '@/helpers/ui/newReserveHelper'
import { useReserveChange } from '@/hooks/reserves/useReserveChange'
import { usePosition } from '@/hooks/ui/usePosition'
import { useResponsive } from '@/hooks/ui/useResponsive'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { LngLat, MapBounds, MapFocus, MapRegion } from '@/interfaces/Map'
import { ReserveAreaDto } from '@/interfaces/api/reserves/ReserveAreaDto'
import { makeMapStyles } from '@/styles/mapStyles'
import { useQuery } from '@tanstack/react-query'
import { useRouter } from 'expo-router'
import { useMemo, useState } from 'react'
import { View } from 'react-native'

const UK_BOUNDS: MapBounds = [-8.2, 49.9, 1.8, 58.8]

// Any further out and the cross could be miles off
const CLOSEST_LOOK_ZOOM = 10.5
const HERE_ZOOM = 13

const NO_AREAS: ReserveAreaDto[] = []

export default function NewReserveScreen() {
  const styles = useThemedStyles(makeMapStyles)
  const router = useRouter()
  const { user } = useAuth()
  const { isDesktop } = useResponsive()
  const { locate } = usePosition()
  const [region, setRegion] = useState<MapRegion | null>(null)
  const [focus, setFocus] = useState<MapFocus | null>(null)
  // Null until they've pointed at it
  const [place, setPlace] = useState<LngLat | null>(null)
  // Null until they've picked another than the likeliest
  const [picked, setPicked] = useState<AreaChoice | null>(null)
  const [isNaming, setIsNaming] = useState(false)

  const reserves = useQuery(reservesQuery())
  const { data, error, isFetching, refetch } = useQuery({ ...reserveAreasQuery(place ?? [0, 0]), enabled: place !== null })
  const areas = data?.areas ?? NO_AREAS
  const choice = useMemo(() => picked ?? likeliestArea(areas), [picked, areas])
  const isAsking = isFetching && !data
  const boundary = useMemo(() => place === null || isAsking ? null : boundaryOfChoice(areas, choice, place), [areas, choice, place, isAsking])

  // The area being thought of fills the map. Without one, it goes where they asked
  const mapFocus = useMemo(() => boundary ? { bounds: boundsOf(boundary) } : focus, [boundary, focus])

  // Back would only lead to the pages for adding it
  const { mutate: add, isPending } = useReserveChange(reserveApi.addReserve, ({ id }) => router.replace({ pathname: '/reserve/[id]', params: { id } }))

  const leave = () => (router.canGoBack() ? router.back() : router.replace('/'))

  const goToMe = async () => {
    const found = await locate()

    if (found) {
      setFocus({ center: found, zoom: HERE_ZOOM })
    }
  }

  const choosePlace = () => {
    if (region) {
      setPicked(null)
      // So coming back to the map leaves it where it is
      setFocus(null)
      setPlace(centreOf(region.bounds))
    }
  }

  const save = ({ name, county, operator }: ReserveFields) => {
    if (place === null) {
      return
    }

    const [longitude, latitude] = place
    const area = 'osm' in choice ? { osm: choice.osm } : { longitude, latitude, radiusKm: CIRCLE_RADIUS_KM[choice.circle] }
    add({ name, county, operator: operator.trim() === '' ? null : operator, ...area })
  }

  if (!user?.isAdmin) {
    return <StateView kind="empty" title="You can't add reserves" message="Only the person who runs this Fledge can. Ask them to add it." />
  }

  const step = () => {
    if (place === null) {
      const isClose = region !== null && region.zoom >= CLOSEST_LOOK_ZOOM

      return (
        <ReserveStep
          key="where"
          title="Add a reserve"
          message={isClose ? 'Move the map until the cross is on the reserve.' : 'Zoom in on the map until you can see where the reserve is.'}
          onBack={leave}
          footer={<Button label="It's here" variant="primary" size="large" disabled={!isClose} onPress={choosePlace} />}
        />
      )
    }

    if (isNaming) {
      return (
        <ReserveStep key="about" title="About the reserve" message="Check these before you add it. Everyone on this Fledge will see it." onBack={() => setIsNaming(false)}>
          <ReserveForm initial={suggestFields(findArea(areas, choice), reserves.data?.reserves ?? [], place)} saveLabel="Add reserve" saving={isPending} onSave={save} />
        </ReserveStep>
      )
    }

    const areaMessage = isAsking
      ? 'Asking OpenStreetMap what it has here. It can take a while.'
      : areas.length > 0 ? 'These are the places OpenStreetMap has around the cross.' : 'A circle around the cross will do.'

    return (
      <ReserveStep
        key="area"
        title="Which area is it?"
        message={areaMessage}
        onBack={() => setPlace(null)}
        footer={isAsking ? undefined : <Button label="Next" variant="primary" size="large" onPress={() => setIsNaming(true)} />}
      >
        {isAsking && <StateView kind="loading" />}
        {!isAsking && error && !data && <StateView kind="error" message={queryErrorMessage(error)} onRetry={refetch} />}
        {!isAsking && <AreaPicker areas={areas} value={choice} onChange={setPicked} />}
      </ReserveStep>
    )
  }

  return (
    <View style={[styles.screen, isDesktop && styles.screenDesktop]}>
      <PlaceMap initialBounds={UK_BOUNDS} focus={mapFocus} boundary={boundary} isChoosing={place === null} attributionBottom={isDesktop ? 0 : 22} onRegionChange={setRegion}>
        {place === null && <IconButton icon="locate" label="Go to where I am" onPress={goToMe} style={styles.floatingButton} />}
      </PlaceMap>
      {step()}
    </View>
  )
}
