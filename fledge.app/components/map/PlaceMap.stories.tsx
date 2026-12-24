import IconButton from '@/components/common/IconButton'
import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { View } from 'react-native'
import { expect, fn } from 'storybook/test'
import { storyAreas } from '../../.storybook/world/reserves'
import PlaceMap from './PlaceMap'

const meta = {
  component: PlaceMap,
  args: { initialBounds: [1.4, 52.58, 1.5, 52.63], focus: null, boundary: null, isChoosing: true, onRegionChange: fn(), children: <IconButton icon="locate" label="Go to where I am" onPress={fn()} /> },
  decorators: [(Story) => <View style={{ height: 500 }}><Story /></View>],
} satisfies Meta<typeof PlaceMap>

export default meta
type Story = StoryObj<typeof meta>

export const Choosing: Story = {
  play: async ({ args, canvas }) => {
    await expect(canvas.getByRole('img', { name: 'The middle of the map' })).toBeVisible()
    await expect(canvas.getByRole('button', { name: 'Go to where I am' })).toBeVisible()
    await expect(args.onRegionChange).toHaveBeenCalled()
  },
}

export const Chosen: Story = {
  args: { isChoosing: false, boundary: storyAreas[0].boundary, children: undefined },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('img', { name: 'The middle of the map' })).toBeNull()
  },
}

export const Dark: Story = { globals: { theme: 'dark' } }
