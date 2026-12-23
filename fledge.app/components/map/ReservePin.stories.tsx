import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect, fn } from 'storybook/test'
import ReservePin from './ReservePin'

const meta = { component: ReservePin, args: { name: 'Fairburn Ings', selected: false, onPress: fn() } } satisfies Meta<typeof ReservePin>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Fairburn Ings' }))
    await expect(args.onPress).toHaveBeenCalledOnce()
  },
}

export const Selected: Story = {
  args: { selected: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Fairburn Ings' })).toHaveAttribute('aria-pressed', 'true')
  },
}

/** The ring fills as birds are found: photographed first, then seen, then heard */
export const Started: Story = {
  args: { progress: { photographed: 5, seen: 19, heard: 7, found: 31, total: 70 } },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Fairburn Ings, 31 of 70 birds' })).toBeVisible()
  },
}

export const StartedDark: Story = { args: { progress: { photographed: 5, seen: 19, heard: 7, found: 31, total: 70 } }, globals: { theme: 'dark' } }

export const StartedSelected: Story = { args: { selected: true, progress: { photographed: 5, seen: 19, heard: 7, found: 31, total: 70 } } }

export const Dark: Story = { globals: { theme: 'dark' } }

export const SelectedDark: Story = { args: { selected: true }, globals: { theme: 'dark' } }

export const LongName: Story = { args: { name: 'Montrose Basin Wildlife Reserve' } }
