import { setCount, setMethod } from '@/helpers/trips/tripChanges'
import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { useState } from 'react'
import { expect, fn } from 'storybook/test'
import { storyBirds } from '../../.storybook/world/birds'
import { storyFound, storyTrip } from '../../.storybook/world/trips'
import TripBirdList from './TripBirdList'

const usual = storyBirds.filter((bird) => bird.code !== 'smew')

const meta = {
  component: TripBirdList,
  args: {
    sightings: storyTrip.sightings, photographed: ['coot'], usual, month: 'December', birds: storyBirds, foundBefore: storyFound,
    onAdd: fn(), onSetCount: fn(), onSetMethod: fn(), onOpen: fn(),
  },
  render: function Render(args) {
    const [trip, setTrip] = useState({ ...storyTrip, sightings: args.sightings })

    return (
      <TripBirdList
        {...args}
        sightings={trip.sightings}
        onAdd={(code, by) => setTrip(setCount(trip, code, (trip.sightings.find((sighting) => sighting.code === code)?.count ?? 0) + by))}
        onSetCount={(code, count) => setTrip(setCount(trip, code, count))}
        onSetMethod={(code, method) => setTrip(setMethod(trip, code, method))}
      />
    )
  },
} satisfies Meta<typeof TripBirdList>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByRole('heading', { name: 'Usual here in December' })).toBeVisible()
    await userEvent.click(canvas.getByRole('button', { name: 'Add Teal' }))
    await userEvent.click(canvas.getByRole('button', { name: 'One more Teal' }))
    await expect(canvas.getByRole('textbox', { name: 'How many: Teal' })).toHaveValue('2')
    await userEvent.click(canvas.getByRole('button', { name: /Teal.*Only heard\?/ }))
    await expect(canvas.getByRole('button', { name: /Teal.*Saw it\?/ })).toBeVisible()
    await userEvent.click(canvas.getByRole('button', { name: 'About Teal' }))
    await expect(args.onOpen).toHaveBeenCalledWith('teal')
  },
}

/** A bird that isn't usual there gets its own list once it's been added */
export const AddByName: Story = {
  play: async ({ canvas, userEvent }) => {
    const search = canvas.getByRole('textbox', { name: 'Add a bird by name' })
    await userEvent.type(search, 'sme')
    await userEvent.click(canvas.getByRole('button', { name: 'Add Smew' }))
    await userEvent.click(canvas.getByRole('button', { name: 'Clear the search' }))
    await expect(canvas.getByRole('heading', { name: 'Also on this trip' })).toBeVisible()
    await expect(canvas.getByRole('button', { name: 'Take Smew off' })).toBeVisible()
    await userEvent.type(search, 'dodo')
    await expect(canvas.getByText('No bird in Fledge matches “dodo”.')).toBeVisible()
  },
}

/** Somewhere with no signal that wasn't opened beforehand */
export const NoList: Story = {
  args: { usual: [], birds: [] },
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/bird list isn't on this device yet/)).toBeVisible()
    await expect(canvas.getByRole('button', { name: 'Take Robin off' })).toBeVisible()
  },
}

/** A bird in a photo was certainly seen, so there's nothing to change */
export const Photographed: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Photographed.')).toBeVisible()
    await expect(canvas.queryByRole('button', { name: /Coot.*Only heard\?/ })).toBeNull()
  },
}

export const Dark: Story = { globals: { theme: 'dark' } }

export const Phone: Story = { globals: { viewport: { value: 'phone' } } }
