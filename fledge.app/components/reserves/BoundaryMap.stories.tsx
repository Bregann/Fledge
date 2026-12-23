import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect } from 'storybook/test'
import { storyReserve } from '../../.storybook/world/reserves'
import BoundaryMap from './BoundaryMap'

const meta = { component: BoundaryMap, args: { name: storyReserve.name, boundary: storyReserve.boundary } } satisfies Meta<typeof BoundaryMap>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole('img', { name: 'Map of Fairburn Ings' })).toBeVisible()
  },
}

export const Dark: Story = { globals: { theme: 'dark' } }
