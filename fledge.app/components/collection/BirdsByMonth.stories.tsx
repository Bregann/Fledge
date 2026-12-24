import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect } from 'storybook/test'
import BirdsByMonth from './BirdsByMonth'

const meta = { component: BirdsByMonth, args: { counts: [22, 18, 0, 31, 104, 12, 0, 6, 27, 40, 35, 29] } } satisfies Meta<typeof BirdsByMonth>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('img', { name: /March: 0, April: 31, May: 104/ })).toBeVisible()
  },
}

/** The first trip */
export const OneMonth: Story = { args: { counts: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3] } }

export const Phone: Story = { globals: { viewport: { value: 'phone' } } }

export const Dark: Story = { globals: { theme: 'dark' } }
