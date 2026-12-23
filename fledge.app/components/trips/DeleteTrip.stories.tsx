import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect, fn } from 'storybook/test'
import DeleteTrip from './DeleteTrip'

const meta = { component: DeleteTrip, args: { onDelete: fn() } } satisfies Meta<typeof DeleteTrip>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Delete trip' }))
    await expect(canvas.getByRole('alert')).toHaveTextContent(/you can't undo it/)
    await userEvent.click(canvas.getByRole('button', { name: 'Keep it' }))
    await expect(args.onDelete).not.toHaveBeenCalled()
    await userEvent.click(canvas.getByRole('button', { name: 'Delete trip' }))
    await userEvent.click(canvas.getByRole('button', { name: 'Delete it' }))
    await expect(args.onDelete).toHaveBeenCalledOnce()
  },
}

export const Dark: Story = {
  globals: { theme: 'dark' },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Delete trip' }))
  },
}
