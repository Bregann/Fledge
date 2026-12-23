import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect } from 'storybook/test'
import { storyBirds } from '../../.storybook/world/birds'
import BirdMonths from './BirdMonths'

const robin = storyBirds.find((bird) => bird.code === 'robin')!

const meta = {
  component: BirdMonths,
  args: { reserveName: 'Fairburn Ings', monthlyFrequency: robin.monthlyFrequency, isSensitive: false },
} satisfies Meta<typeof BirdMonths>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { name: 'When to look at Fairburn Ings' })).toBeVisible()
    await expect(canvas.getByText(/^Common here. Very likely in/)).toBeVisible()
  },
}

export const Dark: Story = { globals: { theme: 'dark' } }

export const Phone: Story = { globals: { viewport: { value: 'phone' } } }
