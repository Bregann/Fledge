import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect, fn } from 'storybook/test'
import { storyTrip } from '../../.storybook/world/trips'
import TripItem from './TripItem'

const meta = { component: TripItem, args: { trip: storyTrip, reserveName: 'Fairburn Ings', onPress: fn() } } satisfies Meta<typeof TripItem>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByText('3 birds')).toBeVisible()
    await userEvent.click(canvas.getByRole('button', { name: /Fairburn Ings/ }))
    await expect(args.onPress).toHaveBeenCalledOnce()
  },
}

/** On the reserve's own page */
export const NoName: Story = {
  args: { reserveName: undefined },
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/^14 December/)).toBeVisible()
  },
}

export const Dark: Story = { globals: { theme: 'dark' } }

export const Phone: Story = { globals: { viewport: { value: 'phone' } } }
