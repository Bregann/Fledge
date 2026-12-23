import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect } from 'storybook/test'
import PhotoCredit from './PhotoCredit'

const meta = { component: PhotoCredit, args: { photo: { bird: 'Kingfisher', source: 0, url: 'https://example.com/photos/1', by: 'Jenny Wren', licence: 'CC BY 4.0' } } } satisfies Meta<typeof PhotoCredit>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: 'Photo: Jenny Wren, CC BY 4.0' })).toBeVisible()
  },
}

export const Dark: Story = { globals: { theme: 'dark' } }
