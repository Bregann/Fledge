import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { Text } from 'react-native'
import { expect } from 'storybook/test'
import Ring from './Ring'
import { themeColours } from '@/constants/theme'

const { ringTrack, seen, photographed } = themeColours.light

const meta = {
  component: Ring,
  args: { size: 124, thickness: 14, total: 70, track: ringTrack, arcs: [{ colour: seen, count: 31 }, { colour: photographed, count: 2 }] },
} satisfies Meta<typeof Ring>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const [, first, second] = canvasElement.querySelectorAll('circle')
    const [length, whole] = first.getAttribute('stroke-dasharray')!.split(/[ ,]+/).map(Number)
    await expect(length / whole).toBeCloseTo(31 / 70)
    // It carries on from where the first one stops
    await expect(Number(second.getAttribute('stroke-dashoffset'))).toBeCloseTo(-length)
  },
}

export const WithMiddle: Story = { args: { children: <Text>33</Text> } }

export const Empty: Story = {
  args: { total: 0 },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll('circle')).toHaveLength(1)
  },
}
