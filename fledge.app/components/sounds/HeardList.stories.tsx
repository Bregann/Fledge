import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect, fn } from 'storybook/test'
import { storySounds } from '../../.storybook/world/sounds'
import HeardList from './HeardList'

const meta = { component: HeardList, args: { birds: storySounds, hasTrip: true, onSelect: fn(), onToggle: fn() } } satisfies Meta<typeof HeardList>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Add Avocet' }))
    await expect(args.onToggle).toHaveBeenCalledWith('avocet')
    await userEvent.click(canvas.getByRole('button', { name: /^Robin/ }))
    await expect(args.onSelect).toHaveBeenCalledWith('robin')
    await expect(canvas.getByText(/Birds you add here count as heard/)).toBeVisible()
  },
}

export const NothingYet: Story = {
  args: { birds: [], hasTrip: false },
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/Nothing yet/)).toBeVisible()
    await expect(canvas.queryByText(/count as heard/)).toBeNull()
  },
}

export const Dark: Story = { globals: { theme: 'dark' } }

export const Phone: Story = { globals: { viewport: { value: 'phone' } } }
