import IconButton from '@/components/common/IconButton'
import { useResponsive } from '@/hooks/ui/useResponsive'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { makeLayoutStyles } from '@/styles/layoutStyles'
import { useRouter } from 'expo-router'
import { ReactNode } from 'react'
import { ScrollView, Text, View } from 'react-native'

interface PageProps {
  title: string
  subtitle?: string
  /** 'tab' pages link to the account page on a phone (the desktop's rail has its own button); 'stack' pages go back */
  kind?: 'tab' | 'stack'
  /** Beside the title, in place of a phone's account button */
  action?: ReactNode
  children: ReactNode
}

/** A scrolling page with its title straight on the page's background */
export default function Page({ title, subtitle, kind = 'tab', action, children }: PageProps) {
  const styles = useThemedStyles(makeLayoutStyles)
  const { isDesktop } = useResponsive()
  const router = useRouter()

  // Opened from a link or a refresh, there's nothing to go back to
  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'))

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.pageContent} keyboardShouldPersistTaps="handled">
      <View style={styles.pageHeader}>
        {kind === 'stack' && <IconButton icon="chevronLeft" label="Back" onPress={goBack} />}
        <View style={styles.pageTitles}>
          <Text style={styles.pageTitle} role="heading" aria-level={1}>{title}</Text>
          {subtitle !== undefined && <Text style={styles.pageSubtitle}>{subtitle}</Text>}
        </View>
        {action}
        {kind === 'tab' && action === undefined && !isDesktop && <IconButton icon="person" label="Your account" onPress={() => router.push('/account')} />}
      </View>
      {children}
    </ScrollView>
  )
}
