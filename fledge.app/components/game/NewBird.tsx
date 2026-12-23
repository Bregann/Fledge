import BirdPhoto from '@/components/birds/BirdPhoto'
import Button from '@/components/common/Button'
import Ring from '@/components/common/Ring'
import SegmentedControl from '@/components/common/SegmentedControl'
import BadgeMark from '@/components/game/BadgeMark'
import { eventColours } from '@/constants/theme'
import { describeNextBadge } from '@/helpers/game/badgeHelper'
import { Find } from '@/helpers/game/findHelper'
import { listInWords } from '@/helpers/ui/wordsHelper'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { TripPhoto } from '@/interfaces/TripPhoto'
import { SightingMethod } from '@/interfaces/api/trips/TripSightingDto'
import { makeGameStyles } from '@/styles/gameStyles'
import { Text, View } from 'react-native'

interface NewBirdProps {
  code: string
  name: string
  reserveName: string
  find: Find
  /** How hard it is to find there, if that's known */
  rarity: string | null
  method: SightingMethod
  /** Theirs, from this trip */
  photo: TripPhoto | null
  onMethodChange: (_method: SightingMethod) => void
  onAddPhoto: () => void
}

const RING = 292
const RING_THICKNESS = 15
const PHOTO = 246

const describeNew = ({ isNewEver, isNewHere }: Find, reserveName: string): string => {
  if (isNewEver) {
    return 'New to your life list'
  }

  return isNewHere ? `New for ${reserveName}` : `Found at ${reserveName}`
}

const describeCount = ({ isRegular, badge, after }: Find): string => {
  if (!isRegular) {
    return `A bonus bird, on top of the usual ${after.total}.`
  }

  const count = `${after.found} of ${after.total} found.`
  return badge === null ? `${count} ${describeNextBadge(after)}.` : count
}

/** A new bird, or one that finished something: the app's one big moment */
export default function NewBird({ code, name, reserveName, find, rarity, method, photo, onMethodChange, onAddPhoto }: NewBirdProps) {
  const styles = useThemedStyles(makeGameStyles)
  const { before, after, badge, finishedSets } = find

  return (
    <View style={styles.event}>
      <View>
        <Ring
          size={RING}
          thickness={RING_THICKNESS}
          total={after.total}
          track={eventColours.ringTrack}
          arcs={[{ count: before.found, colour: eventColours.text }, { count: after.found - before.found, colour: eventColours.fresh }]}
        >
          <BirdPhoto code={code} name={name} size={PHOTO} ownPhoto={photo} />
        </Ring>
        {badge !== null && <View style={styles.eventBadge}><BadgeMark level={badge} size={84} /></View>}
      </View>
      <View style={styles.eventText}>
        <Text style={styles.eventNew}>{describeNew(find, reserveName)}</Text>
        <Text style={styles.eventName} role="heading" aria-level={1}>{name}</Text>
        {badge !== null && <Text style={styles.eventEarned}>{`${badge} badge for ${reserveName}!`}</Text>}
        {finishedSets.length > 0 && <Text style={styles.eventEarned}>{`That's all of ${listInWords(finishedSets.map((set) => set.name), 'and')}!`}</Text>}
        {after.total > 0 && <Text style={styles.eventDetail}>{describeCount(find)}</Text>}
        {rarity !== null && <Text style={styles.eventDetail}>{rarity}</Text>}
      </View>
      {photo === null && (
        <View style={styles.eventMethod}>
          <SegmentedControl
            label="How you found it"
            options={[{ value: 'Heard', label: 'Heard' }, { value: 'Seen', label: 'Seen' }]}
            value={method}
            isOnEvent
            onChange={onMethodChange}
          />
          <Text style={styles.eventHint}>{method === 'Heard' ? 'Heard counts towards your collection. See one to fill its ring in.' : 'A photo gives it an orange ring, but it already counts.'}</Text>
          <Button label="Add your photo" icon="camera" size="large" variant="event" onPress={onAddPhoto} />
        </View>
      )}
    </View>
  )
}
