import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect, fn } from 'storybook/test'
import SegmentedControl from './SegmentedControl'

const meta = {
  component: SegmentedControl,
  args: {
    label: 'Theme',
    options: [{ value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }, { value: 'system', label: 'Same as device' }],
    value: 'light',
    onChange: fn(),
  },
} satisfies Meta<typeof SegmentedControl>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByRole('radio', { name: 'Light' })).toHaveAttribute('aria-checked', 'true')
    await userEvent.click(canvas.getByRole('radio', { name: 'Dark' }))
    await expect(args.onChange).toHaveBeenCalledWith('dark')
  },
}

export const Dark: Story = { args: { value: 'dark' }, globals: { theme: 'dark' } }

/** On the full blue page */
export const Event: Story = { args: { isOnEvent: true } }
