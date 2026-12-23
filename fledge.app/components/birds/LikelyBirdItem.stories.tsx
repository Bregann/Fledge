import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect, fn } from 'storybook/test'
import { storyBirds } from '../../.storybook/world/birds'
import LikelyBirdItem from './LikelyBirdItem'

const goosander = storyBirds.find((bird) => bird.code === 'goosander')!

const meta = { component: LikelyBirdItem, args: { bird: goosander, month: 11, onPress: fn() } } satisfies Meta<typeof LikelyBirdItem>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByText('Very likely')).toBeVisible()
    await userEvent.click(canvas.getByRole('button', { name: /Goosander/ }))
    await expect(args.onPress).toHaveBeenCalledOnce()
  },
}

/** The same bird in summer */
export const AnotherMonth: Story = {
  args: { month: 5 },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Unlikely')).toBeVisible()
  },
}

/** Found here before */
export const Found: Story = {
  args: { method: 'Heard' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: /Goosander/ })).toBeVisible()
    await expect(canvas.getByRole('img', { name: 'Heard' })).toBeVisible()
  },
}

export const Dark: Story = { globals: { theme: 'dark' } }

export const Phone: Story = { globals: { viewport: { value: 'phone' } } }
