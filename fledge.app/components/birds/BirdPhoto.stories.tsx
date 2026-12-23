import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect } from 'storybook/test'
import BirdPhoto from './BirdPhoto'

const meta = { component: BirdPhoto, args: { code: 'kingfisher', name: 'Kingfisher', size: 96 } } satisfies Meta<typeof BirdPhoto>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Missing: Story = {
  args: { look: 'missing' },
  play: async ({ canvasElement }) => {
    const filters = [...canvasElement.querySelectorAll('*')].map((element) => getComputedStyle(element).filter)
    await expect(filters).toContain('grayscale(1)')
  },
}

export const MissingDark: Story = { args: { look: 'missing' }, globals: { theme: 'dark' } }

/** A bird added to the list before it has a photo */
export const NoPhoto: Story = {
  args: { code: 'dodo', name: 'Dodo' },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('D')).toBeVisible()
  },
}
