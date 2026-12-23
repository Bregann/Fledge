import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect, fn } from 'storybook/test'
import { storyBirds } from '../../.storybook/world/birds'
import CollectionItem from './CollectionItem'

const meta = { component: CollectionItem, args: { bird: storyBirds[0], width: 88, onPress: fn() } } satisfies Meta<typeof CollectionItem>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Avocet, still to find' }))
    await expect(args.onPress).toHaveBeenCalledOnce()
  },
}

export const LongName: Story = { args: { bird: { ...storyBirds[0], name: 'Lesser black-backed gull' } } }

export const Dark: Story = { globals: { theme: 'dark' } }
