import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect } from 'storybook/test'
import { storyProgress } from '../../.storybook/world/trips'
import BadgeStatus from './BadgeStatus'

const meta = { component: BadgeStatus, args: { progress: storyProgress(31) } } satisfies Meta<typeof BadgeStatus>

export default meta
type Story = StoryObj<typeof meta>

export const Bronze: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Bronze. 4 more for silver')).toBeVisible()
  },
}

export const NoneYet: Story = {
  args: { progress: storyProgress(3) },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('15 more for bronze')).toBeVisible()
  },
}

export const Everything: Story = {
  args: { progress: storyProgress(70) },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Gold. Every bird found')).toBeVisible()
  },
}

export const Dark: Story = { globals: { theme: 'dark' } }
