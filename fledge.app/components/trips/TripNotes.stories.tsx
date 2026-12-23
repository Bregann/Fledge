import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect, fn } from 'storybook/test'
import TripNotes from './TripNotes'

const meta = { component: TripNotes, args: { notes: '', onChange: fn() } } satisfies Meta<typeof TripNotes>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('textbox', { name: 'Notes' }), 'Frosty')
    await expect(args.onChange).toHaveBeenLastCalledWith('Frosty')
  },
}

export const Dark: Story = { args: { notes: 'Frosty. Ice on the main bay.' }, globals: { theme: 'dark' } }
