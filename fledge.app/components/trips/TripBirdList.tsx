import Button from '@/components/common/Button'
import SearchField from '@/components/common/SearchField'
import TripBirdItem from '@/components/trips/TripBirdItem'
import { FoundBirds } from '@/helpers/trips/collectionHelper'
import { nameFromCode } from '@/helpers/ui/birdNameHelper'
import { searchBirds } from '@/helpers/ui/birdSearchHelper'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { NamedBird } from '@/interfaces/NamedBird'
import { SightingMethod, TripSightingDto } from '@/interfaces/api/trips/TripSightingDto'
import { makeTripStyles } from '@/styles/tripStyles'
import { useState } from 'react'
import { Text, View } from 'react-native'

interface TripBirdListProps {
  sightings: TripSightingDto[]
  /** Codes of the birds with a photo from this trip */
  photographed: string[]
  /** What's usually about at the reserve, the likeliest first. Empty when its list isn't on this device */
  usual: NamedBird[]
  /** e.g. "December" */
  month: string
  /** Every bird in Fledge, to add by name */
  birds: NamedBird[]
  /** What had been found at the reserve before this trip */
  foundBefore: FoundBirds
  onAdd: (_code: string, _by: number) => void
  onSetCount: (_code: string, _count: number) => void
  onSetMethod: (_code: string, _method: SightingMethod) => void
  onOpen: (_code: string) => void
}

const SHORT_LIST = 20
const MOST_RESULTS = 10

/** The birds to tick on a trip. They stay in the same order, so nothing moves while you're counting */
export default function TripBirdList({ sightings, photographed, usual, month, birds, foundBefore, onAdd, onSetCount, onSetMethod, onOpen }: TripBirdListProps) {
  const styles = useThemedStyles(makeTripStyles)
  const [search, setSearch] = useState('')
  const [showAll, setShowAll] = useState(false)

  const isSearching = search.trim() !== ''
  const results = isSearching ? searchBirds(birds, search).slice(0, MOST_RESULTS) : []
  const shown = showAll ? usual : usual.slice(0, SHORT_LIST)
  const others = sightings
    .filter((sighting) => !shown.some((bird) => bird.code === sighting.code))
    .map((sighting) => birds.find((bird) => bird.code === sighting.code) ?? { code: sighting.code, name: nameFromCode(sighting.code), tip: '' })

  const card = (list: NamedBird[]) => (
    <View style={styles.card}>
      {list.map((bird) => (
        <TripBirdItem
          key={bird.code}
          bird={bird}
          sighting={sightings.find((sighting) => sighting.code === bird.code)}
          hasPhoto={photographed.includes(bird.code)}
          isNew={!foundBefore.has(bird.code)}
          onAdd={(by) => onAdd(bird.code, by)}
          onSetCount={(count) => onSetCount(bird.code, count)}
          onSetMethod={(method) => onSetMethod(bird.code, method)}
          onOpen={() => onOpen(bird.code)}
        />
      ))}
    </View>
  )

  return (
    <View style={styles.section}>
      <SearchField value={search} onChange={setSearch} placeholder="Add a bird by name" label="Add a bird by name" />
      {isSearching && (results.length > 0 ? card(results) : <Text style={styles.hint}>No bird in Fledge matches “{search.trim()}”.</Text>)}
      {!isSearching && (
        <>
          {others.length > 0 && (
            <>
              <Text style={styles.sectionTitle} role="heading" aria-level={2}>Also on this trip</Text>
              {card(others)}
            </>
          )}
          {usual.length > 0
            ? (
              <>
                <Text style={styles.sectionTitle} role="heading" aria-level={2}>Usual here in {month}</Text>
                {card(shown)}
                {usual.length > SHORT_LIST && <Button label={showAll ? 'Show fewer' : `Show all ${usual.length}`} onPress={() => setShowAll(!showAll)} />}
              </>
            )
            : <Text style={styles.hint}>This reserve&apos;s bird list isn&apos;t on this device yet. Until there&apos;s signal, add birds by name.</Text>}
        </>
      )}
    </View>
  )
}
