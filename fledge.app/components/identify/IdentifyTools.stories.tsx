import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect, fn } from 'storybook/test'
import IdentifyTools from './IdentifyTools'

const meta = { component: IdentifyTools, args: { onPhoto: fn(), onListen: fn() } } satisfies Meta<typeof IdentifyTools>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Use a photo' }))
    await expect(args.onPhoto).toHaveBeenCalledOnce()
    await userEvent.click(canvas.getByRole('button', { name: 'Listen' }))
    await expect(args.onListen).toHaveBeenCalledOnce()
  },
}

/** For an earlier trip, or on the tab, where listening has its own */
export const NoListening: Story = {
  args: { onListen: undefined },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('button', { name: 'Listen' })).toBeNull()
  },
}

export const DarkPhone: Story = { globals: { theme: 'dark', viewport: { value: 'phone' } } }
