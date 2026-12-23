import PhotoCredit from '@/components/birds/PhotoCredit'
import { birdPhotos } from '@/constants/birdPhotos'
import { lowerFirst } from '@/helpers/ui/wordsHelper'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { LookalikesDto } from '@/interfaces/api/birds/LookalikesDto'
import { makeIdentifyStyles } from '@/styles/identifyStyles'
import { Image } from 'expo-image'
import { Text, View } from 'react-native'

interface ComparisonProps {
  pair: LookalikesDto
  birdName: (_code: string) => string
}

/** Two birds side by side, with the difference to check first standing out */
export default function Comparison({ pair, birdName }: ComparisonProps) {
  const styles = useThemedStyles(makeIdentifyStyles)
  const codes = [pair.first, pair.second]

  return (
    <View style={styles.comparison}>
      <View style={styles.pairPhotos}>
        {codes.map((code) => <Image key={code} source={birdPhotos[code]?.source} accessibilityLabel={birdName(code)} contentFit="cover" style={styles.pairPhoto} />)}
      </View>
      <View style={styles.credits}>
        {codes.map((code) => <View key={code} style={styles.pairCredit}>{birdPhotos[code] && <PhotoCredit photo={birdPhotos[code]} />}</View>)}
      </View>
      <View style={[styles.columns, styles.names]}>
        {codes.map((code) => <Text key={code} style={styles.pairName} role="heading" aria-level={2}>{birdName(code)}</Text>)}
      </View>
      {pair.checks.map((check, index) => {
        const isFirst = index === 0

        return (
          <View key={check.what} style={[styles.check, isFirst && styles.firstCheck]}>
            <Text style={[styles.checkWhat, isFirst && styles.onFirstCheck]}>{isFirst ? `Check this first: ${lowerFirst(check.what)}` : check.what}</Text>
            <View style={styles.columns}>
              <Text style={[styles.checkText, isFirst && styles.onFirstCheck]}>{check.first}</Text>
              <Text style={[styles.checkText, isFirst && styles.onFirstCheck]}>{check.second}</Text>
            </View>
          </View>
        )
      })}
      {pair.note && <Text style={[styles.hint, styles.note]}>{pair.note}</Text>}
    </View>
  )
}
