import { useTheme } from '@/context/themeContext'
import { drawSlices, PICTURE_SECONDS, PICTURE_SLICES, PITCHES, SoundSlice } from '@/helpers/sounds/soundPicture'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { makeSoundStyles } from '@/styles/soundStyles'
import { Text, View } from 'react-native'
import Svg, { Path } from 'react-native-svg'

interface SoundPictureProps {
  slices: SoundSlice[]
  /** The birds that called lately, and how many seconds ago */
  calls: { name: string, ago: number }[]
}

const HEIGHT = 130
/** So names that called together sit under each other */
const NAME_ROWS = 3
const NAME_HEIGHT = 20

/** The last ten seconds of sound: time goes across, high notes are at the top, and louder is darker */
export default function SoundPicture({ slices, calls }: SoundPictureProps) {
  const styles = useThemedStyles(makeSoundStyles)
  const { theme } = useTheme()
  const levels = [theme.colours.border, theme.colours.chartBar, theme.colours.seen]
  const recent = calls.filter(({ ago }) => ago < PICTURE_SECONDS)

  return (
    <View style={styles.picture}>
      <View style={styles.pictureNames}>
        {recent.map(({ name, ago }, index) => {
          const fromRight = ago / PICTURE_SECONDS * 100
          const top = 6 + (index % NAME_ROWS) * NAME_HEIGHT
          // Lined up by whichever end keeps it in the picture
          return <Text key={name} style={[styles.pictureName, { top }, fromRight < 50 ? { right: `${fromRight}%` } : { left: `${100 - fromRight}%` }]}>{name}</Text>
        })}
      </View>
      <View role="img" aria-label={`Sound picture of the last ${PICTURE_SECONDS} seconds`}>
        <Svg width="100%" height={HEIGHT} viewBox={`0 0 ${PICTURE_SLICES} ${PITCHES}`} preserveAspectRatio="none">
          {drawSlices(slices).map((path, index) => <Path key={levels[index]} d={path} stroke={levels[index]} strokeWidth={1} />)}
        </Svg>
      </View>
    </View>
  )
}
