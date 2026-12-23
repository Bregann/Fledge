import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect, fn } from 'storybook/test'
import DeleteButton from './DeleteButton'

const meta = {
  component: DeleteButton,
  args: { label: 'Delete photo', question: "Delete this photo? You can't undo it.", onDelete: fn() },
} satisfies Meta<typeof DeleteButton>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Delete photo' }))
    await expect(canvas.getByRole('alert')).toHaveTextContent(/You can't undo it/)
    await userEvent.click(canvas.getByRole('button', { name: 'Keep it' }))
    await expect(args.onDelete).not.toHaveBeenCalled()
    await userEvent.click(canvas.getByRole('button', { name: 'Delete photo' }))
    await userEvent.click(canvas.getByRole('button', { name: 'Delete it' }))
    await expect(args.onDelete).toHaveBeenCalledOnce()
  },
}

export const Dark: Story = {
  globals: { theme: 'dark' },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Delete photo' }))
  },
}
