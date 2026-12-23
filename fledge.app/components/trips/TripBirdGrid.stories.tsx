import { nameFromCode } from '@/helpers/ui/birdNameHelper'
import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect, fn } from 'storybook/test'
import { storyPhotos, storyTrip } from '../../.storybook/world/trips'
import TripBirdGrid from './TripBirdGrid'

const meta = {
  component: TripBirdGrid,
  args: { sightings: storyTrip.sightings, photos: [], newBirds: ['wren'], birdName: nameFromCode, onOpen: fn() },
} satisfies Meta<typeof TripBirdGrid>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    // New birds come first
    await expect(canvas.getAllByRole('button')[0]).toHaveAccessibleName(/Wren.*Heard.*New/)
    await userEvent.click(canvas.getByRole('button', { name: /Coot.*24 seen/ }))
    await expect(args.onOpen).toHaveBeenCalledWith('coot')
  },
}

export const Photographed: Story = {
  args: { photos: storyPhotos },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('img', { name: 'Photographed' })).toHaveLength(2)
  },
}

export const Dark: Story = { globals: { theme: 'dark' } }

export const Phone: Story = { globals: { viewport: { value: 'phone' } } }
