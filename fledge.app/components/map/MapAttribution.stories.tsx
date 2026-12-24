import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { View } from 'react-native'
import { expect } from 'storybook/test'
import MapAttribution from './MapAttribution'

const meta = {
  component: MapAttribution,
  decorators: [(Story) => <View style={{ height: 120 }}><Story /></View>],
} satisfies Meta<typeof MapAttribution>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: '© OpenStreetMap' })).toBeVisible()

    for (const link of canvas.getAllByRole('link')) {
      await expect(link.getBoundingClientRect().height).toBeGreaterThanOrEqual(44)
    }
  },
}

export const Dark: Story = { globals: { theme: 'dark' } }
