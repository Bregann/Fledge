import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect, fn } from 'storybook/test'
import ChoosePhoto from './ChoosePhoto'

const meta = { component: ChoosePhoto, args: { canTake: true, isOpening: false, onTake: fn(), onChoose: fn() } } satisfies Meta<typeof ChoosePhoto>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Take a photo' }))
    await expect(args.onTake).toHaveBeenCalledOnce()
    await userEvent.click(canvas.getByRole('button', { name: 'Choose a photo' }))
    await expect(args.onChoose).toHaveBeenCalledOnce()
  },
}

/** In a browser */
export const NoCamera: Story = {
  args: { canTake: false },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('button', { name: 'Take a photo' })).toBeNull()
  },
}

export const Opening: Story = { args: { isOpening: true } }

export const Dark: Story = { globals: { theme: 'dark' } }
