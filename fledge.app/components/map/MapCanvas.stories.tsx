import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { Text, View } from 'react-native'
import { expect, fn, waitFor } from 'storybook/test'
import { storyReserve } from '../../.storybook/world/reserves'
import MapCanvas from './MapCanvas'
import MapMarker from './MapMarker'

const meta = {
  component: MapCanvas,
  args: { initialBounds: [-1.4, 53.7, -1.2, 53.8], onRegionChange: fn(), onPress: fn() },
  decorators: [(Story) => <View style={{ height: 500 }}><Story /></View>],
} satisfies Meta<typeof MapCanvas>

export default meta
type Story = StoryObj<typeof meta>

/** Says what it's showing straight away, before any tiles arrive */
export const Interactive: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await waitFor(() => expect(args.onRegionChange).toHaveBeenCalled())
    await userEvent.click(canvas.getByRole('region', { name: 'Map' }))
    await waitFor(() => expect(args.onPress).toHaveBeenCalledOnce())
  },
}

export const WithBoundary: Story = { args: { boundary: storyReserve.boundary } }

export const WithBoundaryDark: Story = { args: { boundary: storyReserve.boundary }, globals: { theme: 'dark' } }

/** Moves when it's given somewhere to go */
export const Focused: Story = {
  args: { focus: { center: [1.62, 52.24], zoom: 11 } },
  play: async ({ args }) => {
    await waitFor(() => expect(args.onRegionChange).toHaveBeenLastCalledWith(expect.objectContaining({ zoom: 11 })), { timeout: 8000 })
  },
}

/** Pressing something on the map isn't pressing the map */
export const PressOnAMarker: Story = {
  args: { children: <MapMarker id="here" position={[-1.3, 53.75]} anchorY={10}><Text>Here</Text></MapMarker> },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(await canvas.findByText('Here'))
    await expect(args.onPress).not.toHaveBeenCalled()
  },
}
