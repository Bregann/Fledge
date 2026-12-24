import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect, fn } from 'storybook/test'
import { storySlices, storySounds } from '../../.storybook/world/sounds'
import ListeningPanel from './ListeningPanel'

const meta = {
  component: ListeningPanel,
  args: { slices: storySlices, calls: storySounds, isPaused: false, onPause: fn(), onCarryOn: fn(), onDone: fn() },
} satisfies Meta<typeof ListeningPanel>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Pause' }))
    await expect(args.onPause).toHaveBeenCalledOnce()
    await userEvent.click(canvas.getByRole('button', { name: 'Done' }))
    await expect(args.onDone).toHaveBeenCalledOnce()
  },
}

export const Paused: Story = {
  args: { isPaused: true },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Carry on' }))
    await expect(args.onCarryOn).toHaveBeenCalledOnce()
  },
}

/** On the tab with no trip open */
export const NowhereToGoBackTo: Story = {
  args: { onDone: undefined },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('button', { name: 'Done' })).toBeNull()
  },
}

export const DarkPhone: Story = { globals: { theme: 'dark', viewport: { value: 'phone' } } }
