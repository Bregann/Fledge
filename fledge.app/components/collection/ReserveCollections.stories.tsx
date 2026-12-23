import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect, fn } from 'storybook/test'
import ReserveCollections from './ReserveCollections'

const meta = {
  component: ReserveCollections,
  args: {
    collections: [
      { reserveId: 3, progress: { photographed: 5, seen: 19, heard: 7, found: 31, total: 70 }, tripCount: 6 },
      { reserveId: 6, progress: { photographed: 0, seen: 1, heard: 0, found: 1, total: 96 }, tripCount: 1 },
    ],
    reserveName: (id) => id === 3 ? 'Fairburn Ings' : 'Minsmere',
    onSelect: fn(),
  },
} satisfies Meta<typeof ReserveCollections>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByRole('heading', { name: '2 reserves started' })).toBeVisible()
    await userEvent.click(canvas.getByRole('button', { name: /Minsmere/ }))
    await expect(args.onSelect).toHaveBeenCalledWith(6)
  },
}

export const Dark: Story = { globals: { theme: 'dark' } }
