import { nameFromCode } from '@/helpers/ui/birdNameHelper'
import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect, fn } from 'storybook/test'
import SuggestionPicker from './SuggestionPicker'

const meta = {
  component: SuggestionPicker,
  args: {
    suggestions: [
      { code: 'wigeon', match: 'Good', reason: 'Chestnut head with a cream stripe down the forehead.' },
      { code: 'teal', match: 'Possible', reason: 'About the right size, but it would have a green eye patch.' },
      { code: 'pochard', match: 'Unlikely', reason: 'The head colour fits. The body would be plain grey.' },
    ],
    birdName: nameFromCode,
    chosen: null,
    onChoose: fn(),
  },
} satisfies Meta<typeof SuggestionPicker>

export default meta
type Story = StoryObj<typeof meta>

/** Nothing's chosen to begin with, even when one's a good match */
export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    canvas.getAllByRole('radio').forEach((radio) => expect(radio).toHaveAttribute('aria-checked', 'false'))
    await expect(canvas.getByText('Good match')).toBeVisible()
    await userEvent.click(canvas.getByRole('radio', { name: /^Teal/ }))
    await expect(args.onChoose).toHaveBeenCalledWith('teal')
  },
}

export const Chosen: Story = {
  args: { chosen: 'wigeon' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('radio', { name: /^Wigeon/ })).toHaveAttribute('aria-checked', 'true')
  },
}

export const Dark: Story = { args: Chosen.args, globals: { theme: 'dark' } }

export const Phone: Story = { args: Chosen.args, globals: { viewport: { value: 'phone' } } }
