import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect } from 'storybook/test'
import { storySlices, storySounds } from '../../.storybook/world/sounds'
import SoundPicture from './SoundPicture'

const meta = { component: SoundPicture, args: { slices: storySlices, calls: storySounds } } satisfies Meta<typeof SoundPicture>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('img', { name: 'Sound picture of the last 10 seconds' })).toBeVisible()
    await expect(canvas.getByText('Avocet')).toBeVisible()
  },
}

/** The first moments, before there's ten seconds to show */
export const JustStarted: Story = { args: { slices: storySlices.slice(0, 20), calls: [] } }

/** Its call has gone off the left of the picture */
export const CalledAWhileAgo: Story = {
  args: { calls: [{ name: 'Robin', ago: 14 }] },
  play: async ({ canvas }) => {
    await expect(canvas.queryByText('Robin')).toBeNull()
  },
}

export const Dark: Story = { globals: { theme: 'dark' } }

export const Phone: Story = { globals: { viewport: { value: 'phone' } } }
