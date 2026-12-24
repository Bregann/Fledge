import { nameFromCode } from '@/helpers/ui/birdNameHelper'
import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { View } from 'react-native'
import { expect, fn } from 'storybook/test'
import { olderStoryTrip, storyPhotos, storyTrip, storyTrips } from '../../.storybook/world/trips'
import StatsSummary from './StatsSummary'

const meta = {
  component: StatsSummary,
  args: {
    trips: storyTrips,
    photos: storyPhotos,
    birdName: nameFromCode,
    reserveName: (id) => id === 3 ? 'Fairburn Ings' : 'Minsmere',
    onOpenBird: fn(),
    onOpenTrip: fn(),
    onOpenReserve: fn(),
  },
  decorators: [(Story) => <View style={{ gap: 24 }}><Story /></View>],
} satisfies Meta<typeof StatsSummary>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: /Coot.*On 1 trip.*24/ }))
    await expect(args.onOpenBird).toHaveBeenCalledWith('coot')
    await userEvent.click(canvas.getByRole('button', { name: /Biggest count: Coot/ }))
    await expect(args.onOpenTrip).toHaveBeenCalledWith(storyTrip.id)
    await userEvent.click(canvas.getByRole('button', { name: /Fairburn Ings.*4 different birds.*2 trips/ }))
    await expect(args.onOpenReserve).toHaveBeenCalledWith(3)
  },
}

export const OneYear: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('radio', { name: '2025' }))
    await expect(canvas.getByRole('button', { name: /Avocet.*On 1 trip.*6/ })).toBeVisible()
    await expect(canvas.queryByText('Minsmere')).toBeNull()
  },
}

/** Only out in one year, so there's nothing to choose between */
export const FirstYear: Story = {
  args: { trips: [olderStoryTrip] },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('radiogroup')).toBeNull()
    await expect(canvas.getByText('Reserve visited')).toBeVisible()
  },
}

/** A trip with nothing on it yet */
export const NoBirds: Story = {
  args: { trips: [{ ...storyTrip, sightings: [] }] },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('heading', { name: 'Best trips' })).toBeNull()
    await expect(canvas.getByRole('heading', { name: 'Most visited' })).toBeVisible()
  },
}

export const Phone: Story = { globals: { viewport: { value: 'phone' } } }

export const DarkPhone: Story = { globals: { theme: 'dark', viewport: { value: 'phone' } } }
