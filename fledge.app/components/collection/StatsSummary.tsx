import BirdsByMonth from '@/components/collection/BirdsByMonth'
import StatItem from '@/components/collection/StatItem'
import StatTile from '@/components/collection/StatTile'
import YearPicker from '@/components/collection/YearPicker'
import Button from '@/components/common/Button'
import { filterByYear, listYears, measureStats } from '@/helpers/trips/statsHelper'
import { formatDate } from '@/helpers/ui/dateHelper'
import { countWords, formatNumber } from '@/helpers/ui/wordsHelper'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { TripPhoto } from '@/interfaces/TripPhoto'
import { TripDto } from '@/interfaces/api/trips/TripDto'
import { makeCollectionStyles } from '@/styles/collectionStyles'
import { useMemo, useState } from 'react'
import { Text, View } from 'react-native'

interface StatsSummaryProps {
  /** All of their trips, the latest first */
  trips: TripDto[]
  photos: TripPhoto[]
  birdName: (_code: string) => string
  reserveName: (_id: number) => string
  onOpenBird: (_code: string) => void
  onOpenTrip: (_id: string) => void
  onOpenReserve: (_id: number) => void
}

const SHORT_LIST = 5

/** Everything they've done added up, for all time or one year */
export default function StatsSummary({ trips, photos, birdName, reserveName, onOpenBird, onOpenTrip, onOpenReserve }: StatsSummaryProps) {
  const styles = useThemedStyles(makeCollectionStyles)
  const [year, setYear] = useState<number | null>(null)
  const [showAllBirds, setShowAllBirds] = useState(false)
  const years = useMemo(() => listYears(trips), [trips])
  const { tripCount, reserveCount, birdCount, counted, birds, fullestTrip, biggestCount, birdsByMonth, reserves } = useMemo(
    () => measureStats(filterByYear(trips, year), photos),
    [trips, photos, year]
  )
  const describeTrip = (trip: TripDto) => `${reserveName(trip.reserveId)}, ${formatDate(trip.startedAt)}`

  return (
    <>
      {years.length > 1 && <YearPicker years={years} year={year} onChange={setYear} />}
      <View style={styles.tiles}>
        <StatTile value={tripCount} label={tripCount === 1 ? 'Trip' : 'Trips'} />
        <StatTile value={reserveCount} label={reserveCount === 1 ? 'Reserve visited' : 'Reserves visited'} />
        <StatTile value={birdCount} label={birdCount === 1 ? 'Kind of bird' : 'Different birds'} />
        <StatTile value={counted} label={counted === 1 ? 'Bird counted' : 'Birds counted'} />
      </View>
      {birds.length > 0 && (
        <View style={styles.section}>
          <View>
            <Text style={styles.sectionTitle} role="heading" aria-level={2}>Most counted</Text>
            <Text style={styles.itemDetail}>Your counts from every trip added up, seen or heard</Text>
          </View>
          <View style={styles.card}>
            {(showAllBirds ? birds : birds.slice(0, SHORT_LIST)).map(({ bird, count, tripCount: birdTrips }) => (
              <StatItem key={bird.code} bird={bird} name={birdName(bird.code)} detail={`On ${countWords(birdTrips, 'trip')}`} value={formatNumber(count)} onPress={() => onOpenBird(bird.code)} />
            ))}
          </View>
          {birds.length > SHORT_LIST && <Button label={showAllBirds ? 'Show fewer' : `Show all ${birds.length}`} onPress={() => setShowAllBirds(!showAllBirds)} />}
        </View>
      )}
      {fullestTrip && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle} role="heading" aria-level={2}>Best trips</Text>
          <View style={styles.card}>
            <StatItem name="Most different birds" detail={describeTrip(fullestTrip)} value={countWords(fullestTrip.sightings.length, 'bird')} onPress={() => onOpenTrip(fullestTrip.id)} />
            {biggestCount && (
              <StatItem
                name={`Biggest count: ${birdName(biggestCount.sighting.code)}`}
                detail={describeTrip(biggestCount.trip)}
                value={formatNumber(biggestCount.sighting.count)}
                onPress={() => onOpenTrip(biggestCount.trip.id)}
              />
            )}
          </View>
        </View>
      )}
      {birds.length > 0 && (
        <View style={styles.section}>
          <View>
            <Text style={styles.sectionTitle} role="heading" aria-level={2}>Month by month</Text>
            <Text style={styles.itemDetail}>{`Different birds found in each month${year === null && years.length > 1 ? ', all years together' : ''}`}</Text>
          </View>
          <View style={[styles.card, styles.chartCard]}><BirdsByMonth counts={birdsByMonth} /></View>
        </View>
      )}
      <View style={styles.section}>
        <Text style={styles.sectionTitle} role="heading" aria-level={2}>Most visited</Text>
        <View style={styles.card}>
          {reserves.slice(0, SHORT_LIST).map((reserve) => (
            <StatItem
              key={reserve.reserveId}
              name={reserveName(reserve.reserveId)}
              detail={countWords(reserve.birdCount, 'different bird')}
              value={countWords(reserve.tripCount, 'trip')}
              onPress={() => onOpenReserve(reserve.reserveId)}
            />
          ))}
        </View>
      </View>
    </>
  )
}
