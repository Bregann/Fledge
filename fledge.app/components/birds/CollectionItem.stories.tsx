import { FoundBird } from '@/interfaces/FoundBird'
import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect, fn, waitFor } from 'storybook/test'
import { storyBirds } from '../../.storybook/world/birds'
import { storyFound, storyFoundWithPhotos } from '../../.storybook/world/trips'
import CollectionItem from './CollectionItem'

const meta = { component: CollectionItem, args: { bird: storyBirds[0], found: undefined as FoundBird | undefined, width: 88, onPress: fn() } } satisfies Meta<typeof CollectionItem>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Avocet, still to find' }))
    await expect(args.onPress).toHaveBeenCalledOnce()
  },
}

export const Seen: Story = {
  args: { found: storyFound.get('avocet') },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Avocet, seen' })).toBeVisible()
  },
}

export const Heard: Story = { args: { found: storyFound.get('wren') } }

/** Their own photo goes on the card */
export const Photographed: Story = {
  args: { bird: storyBirds.find((bird) => bird.code === 'robin'), found: storyFoundWithPhotos.get('robin') },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole('button', { name: 'Robin, photographed' })).toBeVisible()
    await waitFor(() => expect(canvasElement.querySelector('img[src^="data:image/svg"]')).toBeInTheDocument())
  },
}

export const LongName: Story = { args: { bird: { ...storyBirds[0], name: 'Lesser black-backed gull' } } }

export const Dark: Story = { globals: { theme: 'dark' } }
