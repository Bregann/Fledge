import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect } from 'storybook/test'
import MonthChart from './MonthChart'

const meta = {
  component: MonthChart,
  args: { monthlyFrequency: [70, 72, 60, 30, 12, 8, 8, 10, 20, 40, 55, 66], month: 11 },
} satisfies Meta<typeof MonthChart>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('img', { name: /April: likely, May: possible, June: unlikely/ })).toBeVisible()
  },
}

/** Its own best month sets the height of the bars */
export const ScarceBird: Story = { args: { monthlyFrequency: [6, 4, 2, 0, 0, 0, 0, 0, 0, 1, 3, 5] } }

export const Dark: Story = { globals: { theme: 'dark' } }

export const Phone: Story = { globals: { viewport: { value: 'phone' } } }
