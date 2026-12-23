import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect, waitFor } from 'storybook/test'
import { storyPhotos } from '../../.storybook/world/trips'
import PhotoFrame from './PhotoFrame'

const meta = { component: PhotoFrame, args: { uri: storyPhotos[0].source?.large, label: 'Your photo of a Coot' } } satisfies Meta<typeof PhotoFrame>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ canvas }) => {
    // It takes the photo's own shape, which is 3 by 2
    await waitFor(async () => {
      const { width, height } = canvas.getByRole('img', { name: 'Your photo of a Coot' }).getBoundingClientRect()
      await expect(width / height).toBeCloseTo(1.5, 1)
    })
  },
}

/** Still being found on the device */
export const NotFoundYet: Story = { args: { uri: undefined } }

/** Next to something it's compared with */
export const Short: Story = {
  args: { tallest: 200 },
  play: async ({ canvas }) => {
    await waitFor(() => expect(Math.round(canvas.getByRole('img').getBoundingClientRect().height)).toBe(200))
  },
}

export const Dark: Story = { args: { uri: undefined }, globals: { theme: 'dark' } }
