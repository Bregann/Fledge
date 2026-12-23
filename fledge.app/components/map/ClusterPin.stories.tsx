import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect, fn } from 'storybook/test'
import ClusterPin from './ClusterPin'

const meta = { component: ClusterPin, args: { count: 12, onPress: fn() } } satisfies Meta<typeof ClusterPin>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: '12 reserves. Zoom in' }))
    await expect(args.onPress).toHaveBeenCalledOnce()
  },
}

export const Dark: Story = { globals: { theme: 'dark' } }
