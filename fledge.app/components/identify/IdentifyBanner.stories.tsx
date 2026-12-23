import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect, fn } from 'storybook/test'
import IdentifyBanner from './IdentifyBanner'

const meta = { component: IdentifyBanner, args: { onPress: fn() } } satisfies Meta<typeof IdentifyBanner>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: /What's that bird\?/ }))
    await expect(args.onPress).toHaveBeenCalledOnce()
  },
}

export const Dark: Story = { globals: { theme: 'dark' } }
