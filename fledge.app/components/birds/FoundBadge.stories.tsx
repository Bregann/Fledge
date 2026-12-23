import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { View } from 'react-native'
import { expect } from 'storybook/test'
import FoundBadge from './FoundBadge'

const meta = {
  component: FoundBadge,
  args: { state: 'Seen', isInline: true },
  render: () => <View style={{ flexDirection: 'row', gap: 12 }}><FoundBadge state="Photographed" isInline /><FoundBadge state="Seen" isInline /><FoundBadge state="Heard" isInline /></View>,
} satisfies Meta<typeof FoundBadge>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('img', { name: 'Photographed' })).toBeVisible()
    await expect(canvas.getByRole('img', { name: 'Seen' })).toBeVisible()
    await expect(canvas.getByRole('img', { name: 'Heard' })).toBeVisible()
  },
}

export const Dark: Story = { globals: { theme: 'dark' } }
