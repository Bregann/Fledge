import BirdPhoto from '@/components/birds/BirdPhoto'
import Icon from '@/components/common/Icon'
import SearchField from '@/components/common/SearchField'
import { useTheme } from '@/context/themeContext'
import { searchBirds } from '@/helpers/ui/birdSearchHelper'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { NamedBird } from '@/interfaces/NamedBird'
import { makePhotoStyles } from '@/styles/photoStyles'
import { useState } from 'react'
import { Pressable, Text, View } from 'react-native'

interface PhotoBirdPickerProps {
  /** The birds already on the trip, which it's most likely to be */
  onTrip: NamedBird[]
  /** Every bird in Fledge, to find by name */
  birds: NamedBird[]
  /** A bird's code */
  chosen: string | null
  onChoose: (_code: string) => void
}

const MOST_RESULTS = 10

/** Which bird a photo is of */
export default function PhotoBirdPicker({ onTrip, birds, chosen, onChoose }: PhotoBirdPickerProps) {
  const styles = useThemedStyles(makePhotoStyles)
  const { theme } = useTheme()
  const [search, setSearch] = useState('')
  const isSearching = search.trim() !== ''
  const chosenElsewhere = birds.filter((bird) => bird.code === chosen && !onTrip.some((existing) => existing.code === chosen))
  const shown = isSearching ? searchBirds(birds, search).slice(0, MOST_RESULTS) : [...chosenElsewhere, ...onTrip]

  const choose = (code: string) => {
    onChoose(code)
    setSearch('')
  }

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle} role="heading" aria-level={2}>Which bird is it?</Text>
      <SearchField value={search} onChange={setSearch} placeholder="Find a bird by name" label="Find a bird by name" />
      {isSearching && shown.length === 0 && <Text style={styles.hint}>No bird in Fledge matches “{search.trim()}”.</Text>}
      {!isSearching && shown.length === 0 && <Text style={styles.hint}>A bird that isn&apos;t on the trip yet is added to it with its photo.</Text>}
      {shown.length > 0 && (
        <View style={styles.card} role="radiogroup" aria-label="Which bird is it?">
          {shown.map((bird) => (
            <Pressable
              key={bird.code}
              onPress={() => choose(bird.code)}
              role="radio"
              aria-checked={bird.code === chosen}
              style={({ pressed }) => [styles.bird, (pressed || bird.code === chosen) && styles.birdChosen]}
            >
              <BirdPhoto code={bird.code} name={bird.name} size={48} />
              <Text style={styles.birdName}>{bird.name}</Text>
              {bird.code === chosen && <Icon name="check" size={22} strokeWidth={2.6} colour={theme.colours.link} />}
            </Pressable>
          ))}
        </View>
      )}
    </View>
  )
}
