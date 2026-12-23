import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { nameFromCode } from '@/helpers/ui/birdNameHelper'
import { expect } from 'storybook/test'
import { storyLookalikes } from '../../.storybook/world/birds'
import Comparison from './Comparison'

const meta = { component: Comparison, args: { pair: storyLookalikes[0], birdName: nameFromCode } } satisfies Meta<typeof Comparison>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { name: 'Goldeneye' })).toBeVisible()
    await expect(canvas.getByText('Check this first: the face')).toBeVisible()
    await expect(canvas.getByText('Both dive, and both have yellow eyes.')).toBeVisible()
    await expect(canvas.getAllByRole('link', { name: /^Photo: / })).toHaveLength(2)
  },
}

export const Phone: Story = { globals: { viewport: { value: 'phone' } } }

export const Dark: Story = { globals: { theme: 'dark' } }
