import Icon from '@/components/common/Icon'
import { useTheme } from '@/context/themeContext'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { Credit } from '@/interfaces/Credit'
import { makeCreditsStyles } from '@/styles/creditsStyles'
import { Linking, Pressable, Text, View } from 'react-native'

interface CreditItemProps {
  credit: Credit
}

export default function CreditItem({ credit }: CreditItemProps) {
  const styles = useThemedStyles(makeCreditsStyles)
  const { theme } = useTheme()

  return (
    <Pressable role="link" onPress={() => Linking.openURL(credit.url)} style={({ pressed }) => [styles.item, pressed && styles.itemPressed]}>
      <View style={styles.itemText}>
        <Text style={styles.itemTitle}>{credit.title}</Text>
        {credit.detail !== undefined && <Text style={styles.itemDetail}>{credit.detail}</Text>}
      </View>
      <Icon name="external" size={18} colour={theme.colours.muted} />
    </Pressable>
  )
}
