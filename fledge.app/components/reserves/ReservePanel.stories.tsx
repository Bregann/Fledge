import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { View } from 'react-native'
import { expect, fn } from 'storybook/test'
import { storyReserve } from '../../.storybook/world/reserves'
import ReservePanel from './ReservePanel'

const meta = {
  component: ReservePanel,
  args: { name: 'Fairburn Ings', reserve: storyReserve, error: null, onRetry: fn(), onClose: fn() },
  decorators: [(Story) => <View style={{ width: 420 }}><Story /></View>],
} satisfies Meta<typeof ReservePanel>

export default meta
type Story = StoryObj<typeof meta>

export const Loaded: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByRole('heading', { name: 'Fairburn Ings' })).toBeVisible()
    await userEvent.click(canvas.getByRole('button', { name: 'Back to the list' }))
    await expect(args.onClose).toHaveBeenCalledOnce()
  },
}

export const Loading: Story = { args: { reserve: undefined } }

export const Failed: Story = {
  args: { reserve: undefined, error: "Can't reach Fledge. Check your connection and try again" },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Try again' }))
    await expect(args.onRetry).toHaveBeenCalledOnce()
  },
}

export const Dark: Story = { globals: { theme: 'dark' } }
