import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect, fn } from 'storybook/test'
import { minsmereStoryTrip, storyTrip, storyTrips } from '../../.storybook/world/trips'
import TripList from './TripList'

const meta = {
  component: TripList,
  args: { trips: storyTrips, reserveName: (id) => id === 3 ? 'Fairburn Ings' : 'Minsmere', onSelect: fn() },
} satisfies Meta<typeof TripList>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: /Minsmere/ }))
    await expect(args.onSelect).toHaveBeenCalledWith(minsmereStoryTrip)
  },
}

export const Many: Story = {
  args: { trips: Array.from({ length: 9 }, (_, index) => ({ ...storyTrip, id: String(index) })) },
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getAllByRole('button', { name: /Fairburn Ings/ })).toHaveLength(5)
    await userEvent.click(canvas.getByRole('button', { name: 'Show all 9' }))
    await expect(canvas.getAllByRole('button', { name: /Fairburn Ings/ })).toHaveLength(9)
  },
}

export const None: Story = {
  args: { trips: [] },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('heading')).toBeNull()
  },
}

export const Dark: Story = { globals: { theme: 'dark' } }
