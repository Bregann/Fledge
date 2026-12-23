import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect } from 'storybook/test'
import { storyProgress } from '../../.storybook/world/trips'
import TripProgress from './TripProgress'

const meta = { component: TripProgress, args: { before: storyProgress(31), after: storyProgress(33) } } satisfies Meta<typeof TripProgress>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Up from 31 before this trip. 2 more for silver.')).toBeVisible()
  },
}

export const EarnedBadge: Story = {
  args: { after: storyProgress(36) },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Up from 31 before this trip. That earned you silver!')).toBeVisible()
  },
}

export const FirstTrip: Story = { args: { before: storyProgress(0), after: storyProgress(9) } }

export const NothingNew: Story = { args: { after: storyProgress(31) } }

export const DarkPhone: Story = { args: { after: storyProgress(36) }, globals: { theme: 'dark', viewport: { value: 'phone' } } }
