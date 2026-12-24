import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { View } from 'react-native'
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

/** As many as there's room for, on the narrowest phones */
export const Five: Story = {
  args: { label: 'Your collection by', options: ['Birds', 'Reserves', 'Sets', 'Photos', 'Stats'].map((label) => ({ value: label, label })), value: 'Reserves' },
  decorators: [(Story) => <View style={{ width: 288 }}><Story /></View>],
  play: async ({ canvas }) => {
    const heights = canvas.getAllByRole('radio').map((option) => option.firstElementChild!.getBoundingClientRect().height)
    await expect(Math.max(...heights)).toBeLessThan(26)
    await expect(canvas.getByRole('radiogroup').scrollWidth).toBeLessThanOrEqual(288)
  },
}

/** On the full blue page */
export const Event: Story = { args: { isOnEvent: true } }
