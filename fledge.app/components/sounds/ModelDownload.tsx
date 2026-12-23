import Button from '@/components/common/Button'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { makeSoundStyles } from '@/styles/soundStyles'
import { Text, View } from 'react-native'

interface ModelDownloadProps {
  /** In bytes */
  size: number
  state: 'needed' | 'downloading' | 'failed'
  /** How much has arrived, from 0 to 1 */
  downloaded: number
  onDownload: () => void
}

/** Before the first time they listen. It's big enough to ask first, as they may be paying for it */
export default function ModelDownload({ size, state, downloaded, onDownload }: ModelDownloadProps) {
  const styles = useThemedStyles(makeSoundStyles)
  const megabytes = Math.round(size / 1_000_000)
  const percent = Math.round(downloaded * 100)

  return (
    <View style={styles.download}>
      <Text style={styles.downloadTitle} role="heading" aria-level={2}>
        {state === 'downloading' ? 'Learning the birds' : 'Get ready to listen'}
      </Text>
      {state === 'downloading'
        ? (
          <>
            <View style={styles.bar} role="progressbar" aria-label="Download" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
              <View style={[styles.barDone, { width: `${percent}%` }]} />
            </View>
            <Text style={styles.hint}>{Math.round(downloaded * megabytes)} of {megabytes} MB. Keep this page open.</Text>
          </>
        )
        : (
          <>
            <Text style={styles.hint}>
              {state === 'failed'
                ? "The download didn't finish. Check your connection and try again."
                : `Fledge works out what's singing on this device, so it needs to download ${megabytes} MB once. After that it works without signal.`}
            </Text>
            <Button label={state === 'failed' ? 'Try again' : `Download ${megabytes} MB`} variant="primary" size="large" onPress={onDownload} />
          </>
        )}
    </View>
  )
}
