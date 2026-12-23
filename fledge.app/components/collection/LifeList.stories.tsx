import { makeLifeList } from '@/helpers/trips/collectionHelper'
import { nameFromCode } from '@/helpers/ui/birdNameHelper'
import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect, fn } from 'storybook/test'
import { storyPhotos, storyTrips } from '../../.storybook/world/trips'
import LifeList from './LifeList'

const birds = makeLifeList(storyTrips, storyPhotos)

const meta = {
  component: LifeList,
  args: { birds, birdName: nameFromCode, reserveName: (id) => id === 3 ? 'Fairburn Ings' : 'Minsmere', onSelect: fn() },
} satisfies Meta<typeof LifeList>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.getAllByRole('button')).toHaveLength(4)
    await userEvent.click(canvas.getByRole('button', { name: /Wren/ }))
    await expect(args.onSelect).toHaveBeenCalledWith(birds[0])
  },
}

export const Many: Story = {
  args: { birds: Array.from({ length: 30 }, (_, index) => ({ ...birds[0], code: `bird-${index}` })) },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Show all 30' }))
    await expect(canvas.getByText('Bird 29')).toBeInTheDocument()
  },
}

export const Dark: Story = { globals: { theme: 'dark' } }

export const Phone: Story = { globals: { viewport: { value: 'phone' } } }
