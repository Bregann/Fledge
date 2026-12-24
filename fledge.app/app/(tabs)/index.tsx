import ReserveBirds from '@/components/birds/ReserveBirds'
import Button from '@/components/common/Button'
import StateView from '@/components/common/StateView'
import MapAttribution from '@/components/map/MapAttribution'
import MapFilters from '@/components/map/MapFilters'
import MapSearchBar from '@/components/map/MapSearchBar'
import ReserveMap from '@/components/map/ReserveMap'
import ReserveList from '@/components/reserves/ReserveList'
import ReservePanel from '@/components/reserves/ReservePanel'
import ReserveSheet from '@/components/reserves/ReserveSheet'
import TripList from '@/components/trips/TripList'
import { useAuth } from '@/context/authContext'
import { useTrips } from '@/context/tripContext'
import { queryErrorMessage } from '@/helpers/api/apiError'
import { reserveBirdsQuery, reserveQuery, reservesQuery } from '@/helpers/api/queryHelper'
import { listReserveCollections } from '@/helpers/trips/reserveCollectionHelper'
import { ReserveFilter, describeNoReserves, everyReserve, filterReserves, listReserves } from '@/helpers/ui/reserveListHelper'
import { useReserveVisit } from '@/hooks/trips/useReserveVisit'
import { usePosition } from '@/hooks/ui/usePosition'
import { useResponsive } from '@/hooks/ui/useResponsive'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { MapFocus } from '@/interfaces/Map'
import { ReserveSummaryDto } from '@/interfaces/api/reserves/ReserveSummaryDto'
import { makeMapStyles } from '@/styles/mapStyles'
import { useQuery } from '@tanstack/react-query'
import { useRouter } from 'expo-router'
import { useMemo, useState } from 'react'
import { Keyboard, Text, View } from 'react-native'

// Close enough to see a whole reserve, and a day's outing around you
const RESERVE_ZOOM = 11.5
const NEAR_ME_ZOOM = 8.5

const NO_RESERVES: ReserveSummaryDto[] = []

export default function MapScreen() {
  const styles = useThemedStyles(makeMapStyles)
  const router = useRouter()
  const { isDesktop } = useResponsive()
  const { user } = useAuth()
  const { position, locating, locate } = usePosition()
  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [filter, setFilter] = useState(everyReserve)
  const [focus, setFocus] = useState<MapFocus | null>(null)

  const { data, error, isLoading, refetch } = useQuery(reservesQuery())
  const details = useQuery({ ...reserveQuery(selectedId ?? 0), enabled: selectedId !== null })
  // Only the wide screen's panel shows them, and asking for a list can start the server making it
  const birds = useQuery({ ...reserveBirdsQuery(selectedId ?? 0), enabled: selectedId !== null && isDesktop })

  const { trips, photos, reserves: visited } = useTrips()
  const visit = useReserveVisit(selectedId ?? 0)
  const progress = useMemo(() => new Map(listReserveCollections(trips, photos, visited).map((collection) => [collection.reserveId, collection.progress])), [trips, photos, visited])

  const reserves = data?.reserves ?? NO_RESERVES
  const searching = search.trim() !== ''
  const filtered = useMemo(() => filterReserves(reserves, filter, new Set(progress.keys()), position), [reserves, filter, progress, position])
  // A search looks everywhere, so nobody has to undo a filter to find a reserve
  const items = useMemo(() => listReserves(searching ? reserves : filtered, search, position), [searching, reserves, filtered, search, position])
  const selected = useMemo(() => listReserves(reserves, '', position).find((item) => item.reserve.id === selectedId), [reserves, position, selectedId])

  // One found by searching is drawn even if the filter leaves it out
  const mapReserves = useMemo(() => !selected || filtered.includes(selected.reserve) ? filtered : [...filtered, selected.reserve], [filtered, selected])

  const selectOnMap = (reserve: ReserveSummaryDto) => {
    setSelectedId(reserve.id)
    // The sheet makes a phone's map shorter, which could hide the pin that was just pressed
    setFocus({ center: [reserve.longitude, reserve.latitude] })
  }

  const selectFromList = (reserve: ReserveSummaryDto) => {
    Keyboard.dismiss()
    setSearch('')
    setSelectedId(reserve.id)
    setFocus({ center: [reserve.longitude, reserve.latitude], zoom: RESERVE_ZOOM })
  }

  const showNearMe = async () => {
    const found = await locate()

    if (found) {
      setSelectedId(null)
      setFocus({ center: found, zoom: NEAR_ME_ZOOM })
    }
  }

  const changeFilter = async (next: ReserveFilter) => {
    // Asked for the first time it's needed. If they say no, there's nothing to measure from
    if (next.isNearby && !filter.isNearby) {
      const found = await locate()

      if (!found) {
        return
      }

      setFocus({ center: found, zoom: NEAR_ME_ZOOM })
    }

    setSelectedId(null)
    setFilter(next)
  }

  if (!data) {
    return isLoading ? <StateView kind="loading" /> : <StateView kind="error" message={error ? queryErrorMessage(error) : undefined} onRetry={refetch} />
  }

  const noneShown = reserves.length > 0 && filtered.length === 0 ? describeNoReserves(filter) : undefined
  const list = <ReserveList items={items} search={search} emptyMessage={noneShown} onSelect={selectFromList} onAdd={user?.isAdmin ? () => router.push('/reserve/new') : undefined} />

  return (
    <View style={[styles.screen, isDesktop && styles.screenDesktop]}>
      <View style={styles.mapArea}>
        <ReserveMap
          reserves={mapReserves}
          progress={progress}
          selectedId={selectedId}
          boundary={details.data?.boundary ?? null}
          position={position}
          focus={focus}
          onFocusChange={setFocus}
          onSelect={selectOnMap}
          onPressMap={() => setSelectedId(null)}
        />
        <MapAttribution bottom={selected && !isDesktop ? 22 : 0} />
        <View style={[styles.overlay, isDesktop && styles.overlayDesktop]}>
          <MapSearchBar
            search={search}
            locating={locating}
            onSearchChange={(text) => {
              setSearch(text)
              // On a wide screen the results are in the side panel, so make room for them
              setSelectedId(null)
            }}
            onLocate={showNearMe}
            onOpenAccount={isDesktop ? undefined : () => router.push('/account')}
          />
          {!searching && <MapFilters filter={filter} onChange={changeFilter} />}
          {!searching && !isDesktop && noneShown !== undefined && (
            <View style={styles.noneShown} role="status"><Text style={styles.noneShownText}>{noneShown}</Text></View>
          )}
          {searching && !isDesktop && <View style={styles.results}>{list}</View>}
        </View>
      </View>
      {isDesktop && (
        <View style={styles.sidePanel}>
          {selected
            ? (
              <ReservePanel
                name={selected.reserve.name}
                reserve={details.data}
                error={details.error && queryErrorMessage(details.error)}
                onRetry={details.refetch}
                onClose={() => setSelectedId(null)}
                onEdit={user?.isAdmin ? () => router.push({ pathname: '/reserve/edit', params: { id: selected.reserve.id } }) : undefined}
              >
                <Button label={visit.tripButtonLabel} variant="primary" size="large" onPress={visit.goToTrip} />
                <ReserveBirds
                  // Starts again at this month for each reserve
                  key={selected.reserve.id}
                  list={birds.data}
                  found={visit.found}
                  error={birds.error && queryErrorMessage(birds.error)}
                  onRetry={birds.refetch}
                  onSelect={(bird) => router.push({ pathname: '/bird/[code]', params: { code: bird.code, reserve: selected.reserve.id } })}
                />
                <TripList trips={visit.trips} onSelect={(trip) => router.push({ pathname: '/trip/[id]', params: { id: trip.id } })} />
              </ReservePanel>
            )
            : list}
        </View>
      )}
      {selected && !isDesktop && !searching && (
        <ReserveSheet
          item={selected}
          progress={progress.get(selected.reserve.id)}
          onOpen={() => router.push({ pathname: '/reserve/[id]', params: { id: selected.reserve.id } })}
          onClose={() => setSelectedId(null)}
        />
      )}
    </View>
  )
}
