import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { nameFromCode } from '@/helpers/ui/birdNameHelper'
import { expect, fn } from 'storybook/test'
import { storyBirds } from '../../.storybook/world/birds'
import TripChanges from './TripChanges'

const changes = storyBirds.slice(0, 7).map(({ code }) => ({ bird: { code, state: 'Seen' as const, foundAt: '2026-12-23T11:00:00Z', reserveId: 1, photo: null }, what: 'New here: seen' }))

const meta = { component: TripChanges, args: { changes, birdName: nameFromCode, onOpen: fn() } } satisfies Meta<typeof TripChanges>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Show all 7 changes' }))
    await userEvent.click(canvas.getByRole('button', { name: /Reed warbler/ }))
    await expect(args.onOpen).toHaveBeenCalledWith('reed-warbler')
  },
}

export const Few: Story = {
  args: { changes: changes.slice(0, 2) },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('button', { name: /Show/ })).toBeNull()
  },
}

export const None: Story = {
  args: { changes: [] },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('heading')).toBeNull()
  },
}
