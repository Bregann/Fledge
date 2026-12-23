import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect, fn } from 'storybook/test'
import { storyReserves } from '../../.storybook/world/reserves'
import { storyProgress } from '../../.storybook/world/trips'
import ReserveSheet from './ReserveSheet'

const meta = {
  component: ReserveSheet,
  args: { item: { reserve: storyReserves[2], miles: 9.64 }, onOpen: fn(), onClose: fn() },
  globals: { viewport: { value: 'phone' } },
} satisfies Meta<typeof ReserveSheet>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByText('North Yorkshire, 9.6 miles away')).toBeVisible()
    await userEvent.click(canvas.getByRole('button', { name: 'See this reserve' }))
    await expect(args.onOpen).toHaveBeenCalledOnce()
    await userEvent.click(canvas.getByRole('button', { name: 'Close' }))
    await expect(args.onClose).toHaveBeenCalledOnce()
  },
}

export const Started: Story = {
  args: { progress: storyProgress(31) },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Bronze. 4 more for silver')).toBeVisible()
  },
}

export const Dark: Story = { args: { item: { reserve: storyReserves[2], miles: null }, progress: storyProgress(31) }, globals: { theme: 'dark', viewport: { value: 'phone' } } }
