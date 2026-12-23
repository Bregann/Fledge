import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { useState } from 'react'
import { expect, fn } from 'storybook/test'
import { storyBirds } from '../../.storybook/world/birds'
import PhotoBirdPicker from './PhotoBirdPicker'

const meta = {
  component: PhotoBirdPicker,
  args: { onTrip: storyBirds.filter((bird) => ['robin', 'coot'].includes(bird.code)), birds: storyBirds, chosen: null as string | null, onChoose: fn() },
  render: function Render(args) {
    const [chosen, setChosen] = useState(args.chosen)
    return <PhotoBirdPicker {...args} chosen={chosen} onChoose={setChosen} />
  },
} satisfies Meta<typeof PhotoBirdPicker>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getAllByRole('radio')).toHaveLength(2)
    await userEvent.click(canvas.getByRole('radio', { name: 'Robin' }))
    await expect(canvas.getByRole('radio', { name: 'Robin' })).toBeChecked()
  },
}

/** One that isn't on the trip yet */
export const ByName: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('textbox', { name: 'Find a bird by name' }), 'smew')
    await userEvent.click(canvas.getByRole('radio', { name: 'Smew' }))
    await expect(canvas.getAllByRole('radio')).toHaveLength(3)
    await expect(canvas.getByRole('radio', { name: 'Smew' })).toBeChecked()
    await userEvent.type(canvas.getByRole('textbox', { name: 'Find a bird by name' }), 'dodo')
    await expect(canvas.getByText('No bird in Fledge matches “dodo”.')).toBeVisible()
  },
}

export const NothingOnTheTrip: Story = {
  args: { onTrip: [] },
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/is added to it with its photo/)).toBeVisible()
  },
}

export const Dark: Story = { args: { chosen: 'coot' }, globals: { theme: 'dark' } }
