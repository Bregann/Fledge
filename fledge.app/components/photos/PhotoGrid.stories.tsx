import { nameFromCode } from '@/helpers/ui/birdNameHelper'
import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect, fn } from 'storybook/test'
import { storyPhotos } from '../../.storybook/world/trips'
import PhotoGrid from './PhotoGrid'

const meta = {
  component: PhotoGrid,
  args: { title: 'Your photos', photos: storyPhotos, caption: (photo) => nameFromCode(photo.code), onSelect: fn() },
} satisfies Meta<typeof PhotoGrid>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByRole('heading', { name: 'Your photos' })).toBeVisible()
    await userEvent.click(await canvas.findByRole('button', { name: 'Robin' }))
    await expect(args.onSelect).toHaveBeenCalledWith(storyPhotos[1])
  },
}

export const ManyPhone: Story = {
  args: { photos: Array.from({ length: 11 }, (_, index) => ({ ...storyPhotos[index % 2], id: `photo-${index}` })) },
  globals: { viewport: { value: 'phone' } },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(await canvas.findByRole('button', { name: 'Show all 11' }))
    await expect(canvas.getAllByRole('button', { name: /Robin|Coot/ })).toHaveLength(11)
  },
}

export const Dark: Story = { globals: { theme: 'dark' } }
