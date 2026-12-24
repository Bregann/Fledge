import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect } from 'storybook/test'
import StatTile from './StatTile'

const meta = { component: StatTile, args: { value: 1240, label: 'Birds counted' } } satisfies Meta<typeof StatTile>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText('1,240')).toBeVisible()
  },
}

export const Dark: Story = { globals: { theme: 'dark' } }
