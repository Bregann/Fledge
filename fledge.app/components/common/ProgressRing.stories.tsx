import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { Text } from 'react-native'
import { expect } from 'storybook/test'
import ProgressRing from './ProgressRing'

const meta = { component: ProgressRing, args: { size: 148, thickness: 16, photographed: 5, seen: 19, heard: 7, total: 70 } } satisfies Meta<typeof ProgressRing>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ canvasElement }) => {
    // The track, photographed, seen and heard
    await expect(canvasElement.querySelectorAll('circle')).toHaveLength(4)
  },
}

export const Dark: Story = { globals: { theme: 'dark' } }

export const Empty: Story = {
  args: { photographed: 0, seen: 0, heard: 0 },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll('circle')).toHaveLength(1)
  },
}

/** A reserve whose list isn't known yet */
export const NoTotal: Story = {
  args: { total: 0 },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll('circle')).toHaveLength(1)
  },
}

export const Complete: Story = { args: { photographed: 20, seen: 43, heard: 7 } }

export const WithMiddle: Story = { args: { size: 64, thickness: 8, children: <Text>31</Text> } }
