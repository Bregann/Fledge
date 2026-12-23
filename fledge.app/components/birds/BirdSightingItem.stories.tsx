import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect, fn } from 'storybook/test'
import { storyTrip } from '../../.storybook/world/trips'
import BirdSightingItem from './BirdSightingItem'

const meta = { component: BirdSightingItem, args: { sighting: storyTrip.sightings[1], hasPhoto: false, reserveName: 'Fairburn Ings', onPress: fn() } } satisfies Meta<typeof BirdSightingItem>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByText(/14 December.*, 24 of them/)).toBeVisible()
    await userEvent.click(canvas.getByRole('button', { name: /Fairburn Ings/ }))
    await expect(args.onPress).toHaveBeenCalledOnce()
  },
}

export const Photographed: Story = {
  args: { hasPhoto: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('img', { name: 'Photographed' })).toBeVisible()
  },
}

export const HeardDark: Story = { args: { sighting: storyTrip.sightings[2] }, globals: { theme: 'dark' } }
