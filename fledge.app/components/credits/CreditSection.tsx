import CreditItem from '@/components/credits/CreditItem'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { Credit } from '@/interfaces/Credit'
import { makeCreditsStyles } from '@/styles/creditsStyles'
import { Text, View } from 'react-native'

interface CreditSectionProps {
  title: string
  intro: string
  credits: Credit[]
}

export default function CreditSection({ title, intro, credits }: CreditSectionProps) {
  const styles = useThemedStyles(makeCreditsStyles)

  return (
    <View style={styles.section}>
      <Text style={styles.title} role="heading" aria-level={2}>{title}</Text>
      <Text style={styles.intro}>{intro}</Text>
      {credits.length > 0 && (
        <View style={styles.card}>
          {credits.map((credit) => <CreditItem key={credit.url} credit={credit} />)}
        </View>
      )}
    </View>
  )
}
