import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect, fn } from 'storybook/test'
import { storyBirds } from '../../.storybook/world/birds'
import { noBirds, storyFound, storyFoundWithPhotos } from '../../.storybook/world/trips'
import ReserveBirds from './ReserveBirds'

const list = { isReady: true, includesSurroundings: false, birds: storyBirds }

const meta = { component: ReserveBirds, args: { list, found: storyFound, error: null, onRetry: fn(), onSelect: fn() } } satisfies Meta<typeof ReserveBirds>

export default meta
type Story = StoryObj<typeof meta>

export const Loaded: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { name: 'Likely now' })).toBeVisible()
    // The smew isn't a regular, so it isn't one to collect
    await expect(canvas.getByText('11 birds regularly found here')).toBeInTheDocument()
    await expect(canvas.queryByText(/around the reserve/)).toBeNull()
    await expect(canvas.getByText('of 11 birds')).toBeVisible()
    await expect(canvas.queryByRole('heading', { name: 'Bonus birds' })).toBeNull()
  },
}

/** A bird that isn't a regular is kept apart from the collection */
export const BonusBird: Story = {
  args: { found: new Map(storyFound).set('smew', { code: 'smew', state: 'Seen', foundAt: '2026-12-14T11:00:00Z', reserveId: 3, photo: null }) },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { name: 'Bonus birds' })).toBeVisible()
    await expect(await canvas.findByRole('button', { name: 'Smew, seen' })).toBeInTheDocument()
    await expect(canvas.getByText('4')).toBeVisible()
  },
}

export const Photographed: Story = {
  args: { found: storyFoundWithPhotos },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('photographed', { exact: false })).toHaveTextContent('2 photographed')
    await expect(await canvas.findByRole('button', { name: 'Robin, photographed' })).toBeInTheDocument()
  },
}

export const NoneFound: Story = { args: { found: noBirds } }

export const IncludesSurroundings: Story = {
  args: { list: { ...list, includesSurroundings: true } },
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/3 miles around the reserve/)).toBeVisible()
  },
}

export const Loading: Story = { args: { list: undefined } }

export const BeingMade: Story = {
  args: { list: { isReady: false, includesSurroundings: false, birds: [] } },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('status')).toHaveTextContent(/Making this reserve's bird list/)
  },
}

export const NoRecords: Story = {
  args: { list: { ...list, birds: [] } },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('No bird list yet')).toBeVisible()
  },
}

export const Failed: Story = {
  args: { list: undefined, error: "Can't reach Fledge. Check your connection and try again" },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Try again' }))
    await expect(args.onRetry).toHaveBeenCalledOnce()
  },
}

export const Dark: Story = { globals: { theme: 'dark' } }

export const Phone: Story = { globals: { viewport: { value: 'phone' } } }
