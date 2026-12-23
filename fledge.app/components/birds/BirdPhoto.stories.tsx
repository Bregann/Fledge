import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect, waitFor } from 'storybook/test'
import { storyPhotos } from '../../.storybook/world/trips'
import BirdPhoto from './BirdPhoto'

const meta = { component: BirdPhoto, args: { code: 'kingfisher', name: 'Kingfisher', size: 96 } } satisfies Meta<typeof BirdPhoto>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Missing: Story = {
  args: { look: 'Missing' },
  play: async ({ canvasElement }) => {
    const filters = [...canvasElement.querySelectorAll('*')].map((element) => getComputedStyle(element).filter)
    await expect(filters).toContain('grayscale(1)')
  },
}

export const MissingDark: Story = { args: { look: 'Missing' }, globals: { theme: 'dark' } }

export const Seen: Story = {
  args: { look: 'Seen' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('img', { name: 'Seen' })).toBeVisible()
  },
}

export const SeenDark: Story = { args: { look: 'Seen' }, globals: { theme: 'dark' } }

export const Heard: Story = {
  args: { look: 'Heard' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('img', { name: 'Heard' })).toBeVisible()
  },
}

export const HeardDark: Story = { args: { look: 'Heard' }, globals: { theme: 'dark' } }

/** With their own photo in place of the app's */
export const Photographed: Story = {
  args: { look: 'Photographed', ownPhoto: storyPhotos[1] },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole('img', { name: 'Photographed' })).toBeVisible()
    await waitFor(() => expect(canvasElement.querySelector('img[src^="data:image/svg"]')).toBeInTheDocument())
  },
}

export const PhotographedDark: Story = { args: { look: 'Photographed', ownPhoto: storyPhotos[1] }, globals: { theme: 'dark' } }

/** A bird added to the list before it has a photo */
export const NoPhoto: Story = {
  args: { code: 'dodo', name: 'Dodo' },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('D')).toBeVisible()
  },
}
