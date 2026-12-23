import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect } from 'storybook/test'
import Likelihood from './Likelihood'

const meta = { component: Likelihood, args: { frequency: 48 } } satisfies Meta<typeof Likelihood>

export default meta
type Story = StoryObj<typeof meta>

export const Likely: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Likely')).toBeVisible()
  },
}

export const VeryLikely: Story = { args: { frequency: 97 } }

export const Possible: Story = { args: { frequency: 18 } }

export const Unlikely: Story = { args: { frequency: 2 } }

export const Dark: Story = { globals: { theme: 'dark' } }
