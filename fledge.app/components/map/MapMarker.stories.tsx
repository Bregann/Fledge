import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { View } from 'react-native'
import { expect } from 'storybook/test'
import MapCanvas from './MapCanvas'
import MapMarker from './MapMarker'
import PositionDot from './PositionDot'

const meta = {
  component: MapMarker,
  args: { id: 'position', position: [-1.3, 53.75], anchorY: 10, children: <PositionDot /> },
  decorators: [(Story) => <View style={{ height: 400 }}><MapCanvas initialBounds={[-1.4, 53.7, -1.2, 53.8]}><Story /></MapCanvas></View>],
} satisfies Meta<typeof MapMarker>

export default meta
type Story = StoryObj<typeof meta>

/** In the middle of the map, which is where its position is */
export const OnAMap: Story = {
  play: async ({ canvas }) => {
    const dot = (await canvas.findByRole('img', { name: 'Where you are' })).getBoundingClientRect()
    const map = canvas.getByRole('region', { name: 'Map' }).getBoundingClientRect()

    await expect(Math.abs(dot.x + dot.width / 2 - (map.x + map.width / 2))).toBeLessThan(2)
    await expect(Math.abs(dot.y + dot.height / 2 - (map.y + map.height / 2))).toBeLessThan(2)
  },
}
