import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect } from 'storybook/test'
import { storyBird } from '../../.storybook/world/birds'
import BirdDetails from './BirdDetails'

const meta = { component: BirdDetails, args: { bird: storyBird } } satisfies Meta<typeof BirdDetails>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { name: 'How to know it' })).toBeVisible()
    await expect(canvas.getByText('A blue streak, low over the water')).toBeVisible()
    await expect(canvas.getByText(/High, piercing whistle/)).toBeVisible()
    await expect(await canvas.findByAltText('Kingfisher')).toBeInTheDocument()
    await expect(canvas.getByRole('link', { name: /^Photo: / })).toBeVisible()
  },
}

/** A bird added to the list before it has a photo */
export const NoPhoto: Story = {
  args: { bird: { ...storyBird, code: 'dodo', name: 'Dodo' } },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('link')).toBeNull()
  },
}

export const Dark: Story = { globals: { theme: 'dark' } }

export const Phone: Story = { globals: { viewport: { value: 'phone' } } }
