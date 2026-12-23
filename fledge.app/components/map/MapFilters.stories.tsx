import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { everyReserve } from '@/helpers/ui/reserveListHelper'
import { expect, fn } from 'storybook/test'
import MapFilters from './MapFilters'

const meta = { component: MapFilters, args: { filter: everyReserve, onChange: fn() } } satisfies Meta<typeof MapFilters>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByRole('button', { name: 'All' })).toHaveAttribute('aria-pressed', 'true')
    await userEvent.click(canvas.getByRole('button', { name: 'Not visited' }))
    await expect(args.onChange).toHaveBeenCalledWith({ visits: 'notVisited', isNearby: false })
  },
}

/** How far away works alongside the others */
export const Nearby: Story = {
  args: { filter: { visits: 'started', isNearby: true } },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Within 25 miles' }))
    await expect(args.onChange).toHaveBeenCalledWith({ visits: 'started', isNearby: false })
  },
}

export const DarkPhone: Story = { args: Nearby.args, globals: { theme: 'dark', viewport: { value: 'phone' } } }
