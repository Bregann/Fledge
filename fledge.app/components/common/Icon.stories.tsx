import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { useTheme } from '@/context/themeContext'
import { Text, View } from 'react-native'
import Icon, { IconName } from './Icon'

// A Record, so a new icon that isn't listed here fails the type check
const iconNames = Object.keys({
  map: true, trip: true, collection: true, person: true, chevronLeft: true, chevronRight: true, signOut: true, search: true, locate: true, close: true, external: true, plus: true, minus: true, check: true, sound: true, camera: true, bird: true,
} satisfies Record<IconName, true>) as IconName[]

function AllIcons() {
  const { theme } = useTheme()

  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 16 }}>
      {iconNames.map((name) => (
        <View key={name} style={{ width: 96, alignItems: 'center', gap: 6 }}>
          <Icon name={name} colour={theme.colours.text} />
          <Text style={{ color: theme.colours.muted, fontFamily: theme.fonts.body, fontSize: 13 }}>{name}</Text>
        </View>
      ))}
    </View>
  )
}

const meta = { component: Icon, args: { name: 'map', colour: 'currentColor' } } satisfies Meta<typeof Icon>

export default meta
type Story = StoryObj<typeof meta>

/** Every icon in the set */
export const All: Story = { render: () => <AllIcons /> }
