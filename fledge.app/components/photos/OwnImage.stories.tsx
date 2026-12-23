import { onlineManager } from '@tanstack/react-query'
import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { act } from 'react'
import { expect, waitFor } from 'storybook/test'
import { storyPhotos } from '../../.storybook/world/trips'
import OwnImage from './OwnImage'

const meta = {
  component: OwnImage,
  args: { uri: storyPhotos[0].source?.small, accessibilityLabel: 'A coot', style: { width: 240, height: 160 } },
} satisfies Meta<typeof OwnImage>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole('img', { name: 'A coot' })).toBeInTheDocument()
  },
}

/** Asked for again once the signal's back */
export const NoSignal: Story = {
  args: { uri: 'data:image/png;base64,broken' },
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(canvasElement.querySelector('img')).not.toBeNull())
    const failed = canvasElement.querySelector('img')
    await new Promise((resolve) => setTimeout(resolve, 200))
    await act(async () => {
      onlineManager.setOnline(false)
      onlineManager.setOnline(true)
    })
    await waitFor(() => expect(canvasElement.querySelector('img')).not.toBe(failed))
  },
}
