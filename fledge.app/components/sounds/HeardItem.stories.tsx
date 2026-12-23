import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect, fn } from 'storybook/test'
import { storySounds } from '../../.storybook/world/sounds'
import HeardItem from './HeardItem'

const [before, added, fresh] = storySounds
const meta = { component: HeardItem, args: { bird: fresh, onPress: fn(), onToggle: fn() } } satisfies Meta<typeof HeardItem>

export default meta
type Story = StoryObj<typeof meta>

/** New here, and calling as they look at it */
export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByText('Calling now')).toBeVisible()
    await expect(canvas.getByText('Not usually here in December')).toBeVisible()
    await userEvent.click(canvas.getByRole('button', { name: 'Add Avocet' }))
    await expect(args.onToggle).toHaveBeenCalledOnce()
    await userEvent.click(canvas.getByRole('button', { name: /^Avocet New/ }))
    await expect(args.onPress).toHaveBeenCalledOnce()
  },
}

export const Added: Story = {
  args: { bird: added },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Wren, Added. Take it off' }))
    await expect(args.onToggle).toHaveBeenCalledOnce()
  },
}

export const OnTheTripAlready: Story = {
  args: { bird: before },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('On your trip')).toBeVisible()
    await expect(canvas.getAllByRole('button')).toHaveLength(1)
  },
}

export const NoTrip: Story = {
  args: { bird: { ...fresh, onTrip: null } },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('button', { name: 'Add Avocet' })).toBeNull()
  },
}

export const DarkPhone: Story = { globals: { theme: 'dark', viewport: { value: 'phone' } } }
