import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect, fn } from 'storybook/test'
import { listChoices } from '@/helpers/ui/identifyHelper'
import SizeQuestion from './SizeQuestion'

const meta = { component: SizeQuestion, args: { choices: listChoices([]).sizes, picked: 'Pigeon', onToggle: fn() } } satisfies Meta<typeof SizeQuestion>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByRole('button', { name: 'Pigeon' })).toHaveAttribute('aria-pressed', 'true')
    await userEvent.click(canvas.getByRole('button', { name: 'Robin' }))
    await expect(args.onToggle).toHaveBeenCalledWith('Robin')
  },
}

export const Dark: Story = { globals: { theme: 'dark' } }

export const Phone: Story = { globals: { viewport: { value: 'phone' } } }
