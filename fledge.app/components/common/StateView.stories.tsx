import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect, fn } from 'storybook/test'
import StateView from './StateView'

const meta = { component: StateView } satisfies Meta<typeof StateView>

export default meta
type Story = StoryObj<typeof meta>

export const Loading: Story = { args: { kind: 'loading' } }

export const Empty: Story = { args: { kind: 'empty', title: 'No trips yet', message: 'Start one when you get to a reserve.' } }

export const Error: Story = {
  args: { kind: 'error', message: 'Can\'t reach Fledge', onRetry: fn() },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Try again' }))
    await expect(args.onRetry).toHaveBeenCalledOnce()
  },
}
