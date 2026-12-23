import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect, fn } from 'storybook/test'
import { storyBirds } from '../../.storybook/world/birds'
import { noBirds, storyFound } from '../../.storybook/world/trips'
import CollectionGrid from './CollectionGrid'

// Enough for more than three rows on a phone
const manyBirds = [0, 1].flatMap((copy) => storyBirds.map((bird) => ({ ...bird, code: copy === 0 ? bird.code : `${bird.code}-${copy}` })))

const meta = { component: CollectionGrid, args: { title: 'Collection', hint: '12 birds regularly found here', birds: storyBirds, found: noBirds, onSelect: fn() } } satisfies Meta<typeof CollectionGrid>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByText('12 birds regularly found here')).toBeVisible()
    await userEvent.click(await canvas.findByRole('button', { name: 'Robin, still to find' }))
    await expect(args.onSelect).toHaveBeenCalledWith(storyBirds.find((bird) => bird.code === 'robin'))
  },
}

export const SomeFound: Story = {
  args: { found: storyFound },
  play: async ({ canvas, userEvent }) => {
    await expect(await canvas.findByRole('button', { name: 'Robin, seen' })).toBeVisible()
    await userEvent.click(canvas.getByRole('radio', { name: 'Found' }))
    await expect(canvas.queryByRole('button', { name: /still to find/ })).toBeNull()
    await userEvent.click(canvas.getByRole('radio', { name: 'To find' }))
    await expect(canvas.queryByRole('button', { name: /, (seen|heard)/ })).toBeNull()
    await expect(canvas.getAllByRole('button', { name: /still to find/ })).toHaveLength(8)
  },
}

export const Phone: Story = {
  args: { birds: manyBirds },
  globals: { viewport: { value: 'phone' } },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(await canvas.findByRole('button', { name: 'Show all 24' }))
    await expect(canvas.getAllByRole('button', { name: /still to find/ })).toHaveLength(24)
    await userEvent.click(canvas.getByRole('button', { name: 'Show fewer' }))
    await expect(canvas.getAllByRole('button', { name: /still to find/ })).toHaveLength(12)
  },
}

export const Dark: Story = { args: { found: storyFound }, globals: { theme: 'dark' } }
