import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect, fn } from 'storybook/test'
import YearPicker from './YearPicker'

const meta = { component: YearPicker, args: { years: [2026, 2025], year: null, onChange: fn() } } satisfies Meta<typeof YearPicker>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByRole('radio', { name: 'All time' })).toHaveAttribute('aria-checked', 'true')
    await userEvent.click(canvas.getByRole('radio', { name: '2025' }))
    await expect(args.onChange).toHaveBeenCalledWith(2025)
  },
}

export const Many: Story = { args: { years: Array.from({ length: 9 }, (_, index) => 2034 - index), year: 2030 }, globals: { viewport: { value: 'phone' } } }

export const Dark: Story = { args: { year: 2026 }, globals: { theme: 'dark' } }
