import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect, fn } from 'storybook/test'
import { storyLooks } from '../../.storybook/world/birds'
import { listChoices } from '@/helpers/ui/identifyHelper'
import ChoiceQuestion from './ChoiceQuestion'

const { colours, places } = listChoices(storyLooks)

const meta = {
  component: ChoiceQuestion<string>,
  args: { question: 'Where was it?', choices: places, picked: ['Reeds'], onToggle: fn() },
} satisfies Meta<typeof ChoiceQuestion<string>>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByRole('button', { name: 'Reeds' })).toHaveAttribute('aria-pressed', 'true')
    await userEvent.click(canvas.getByRole('button', { name: 'On the water' }))
    await expect(args.onToggle).toHaveBeenCalledWith('Water')
  },
}

export const Colours: Story = { args: { question: 'Which colours stood out?', choices: colours, picked: ['Black', 'White'] } }

export const ColoursDark: Story = { args: Colours.args, globals: { theme: 'dark' } }
