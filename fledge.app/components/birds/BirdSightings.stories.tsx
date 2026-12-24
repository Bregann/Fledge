import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect, fn } from 'storybook/test'
import { olderStoryTrip, storyPhotos, storyTrip, storyTrips } from '../../.storybook/world/trips'
import BirdSightings from './BirdSightings'

const meta = {
  component: BirdSightings,
  args: { code: 'robin', trips: storyTrips, photos: [], reserveName: (id) => id === 3 ? 'Fairburn Ings' : 'Minsmere', onSelect: fn() },
} satisfies Meta<typeof BirdSightings>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByText('3 counted, over 2 trips')).toBeVisible()
    const sightings = canvas.getAllByRole('button', { name: /Fairburn Ings/ })
    await expect(sightings).toHaveLength(2)
    await userEvent.click(sightings[1])
    await expect(args.onSelect).toHaveBeenCalledWith(olderStoryTrip)
  },
}

export const Many: Story = {
  args: { trips: Array.from({ length: 8 }, (_, index) => ({ ...storyTrip, id: String(index) })) },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Show all 8' }))
    await expect(canvas.getAllByRole('button', { name: /Fairburn Ings/ })).toHaveLength(8)
  },
}

export const WithPhoto: Story = {
  args: { photos: storyPhotos.filter((photo) => photo.code === 'robin') },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('img', { name: 'Photographed' })).toHaveLength(1)
  },
}

export const None: Story = {
  args: { code: 'smew' },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("You haven't found one yet.")).toBeVisible()
  },
}

export const Dark: Story = { globals: { theme: 'dark' } }
