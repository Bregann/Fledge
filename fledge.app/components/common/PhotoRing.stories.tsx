import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect } from 'storybook/test'
import kingfisher from '@/assets/photos/kingfisher.jpg'
import PhotoRing from './PhotoRing'

const meta = { component: PhotoRing, args: { source: { uri: kingfisher as unknown as string }, label: 'Kingfisher', size: 96 } } satisfies Meta<typeof PhotoRing>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(await canvas.findByAltText('Kingfisher')).toBeInTheDocument()
  },
}

export const Large: Story = { args: { size: 300 } }

export const Dark: Story = { globals: { theme: 'dark' } }
