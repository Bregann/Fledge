import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect, fn } from 'storybook/test'
import { storyBirds } from '../../.storybook/world/birds'
import { storyTrip } from '../../.storybook/world/trips'
import TripBirdItem from './TripBirdItem'

const robin = storyBirds.find((bird) => bird.code === 'robin')!
const [seen] = storyTrip.sightings

const meta = {
  component: TripBirdItem,
  args: { bird: robin, sighting: undefined, hasPhoto: false, isNew: true, onAdd: fn(), onSetCount: fn(), onSetMethod: fn(), onOpen: fn() },
} satisfies Meta<typeof TripBirdItem>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Add Robin' }))
    await expect(args.onAdd).toHaveBeenCalledWith(1)
    await userEvent.click(canvas.getByRole('button', { name: 'About Robin' }))
    await expect(args.onOpen).toHaveBeenCalledOnce()
  },
}

export const Seen: Story = {
  args: { sighting: seen },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: /Robin.*New.*Only heard\?/ }))
    await expect(args.onSetMethod).toHaveBeenCalledWith('Heard')
    await userEvent.click(canvas.getByRole('button', { name: 'Take Robin off' }))
    await expect(args.onAdd).toHaveBeenCalledWith(-1)
  },
}

export const HeardBefore: Story = {
  args: { sighting: { ...seen, method: 'Heard', count: 2 }, isNew: false },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: /Robin.*Saw it\?/ }))
    await expect(args.onSetMethod).toHaveBeenCalledWith('Seen')
    await expect(canvas.getByRole('button', { name: 'One fewer Robin' })).toBeVisible()
  },
}

export const Photographed: Story = {
  args: { sighting: seen, hasPhoto: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('img', { name: 'Photographed' })).toBeVisible()
    await expect(canvas.queryByRole('button', { name: /Only heard/ })).toBeNull()
  },
}

export const Dark: Story = { args: { sighting: seen }, globals: { theme: 'dark' } }

/** The most that has to fit on a phone */
export const LongPhone: Story = {
  args: { bird: { ...robin, name: 'Lesser black-backed gull' }, sighting: { ...seen, count: 1200 } },
  globals: { viewport: { value: 'phone' } },
}
