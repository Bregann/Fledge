import { currentMonth, monthNames, moveMonth } from '@/helpers/ui/monthHelper'
import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect, fn } from 'storybook/test'
import { storyBirds } from '../../.storybook/world/birds'
import { storyFound } from '../../.storybook/world/trips'
import LikelyBirds from './LikelyBirds'

const meta = { component: LikelyBirds, args: { birds: storyBirds, found: storyFound, onSelect: fn() } } satisfies Meta<typeof LikelyBirds>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByRole('heading', { name: 'Likely now' })).toBeVisible()
    await userEvent.click(canvas.getByRole('button', { name: /Robin/ }))
    await expect(args.onSelect).toHaveBeenCalledWith(storyBirds.find((bird) => bird.code === 'robin'))
  },
}

export const NextMonth: Story = {
  play: async ({ canvas, userEvent }) => {
    const next = monthNames[moveMonth(currentMonth(), 1)]
    await userEvent.click(canvas.getByRole('button', { name: `Show ${next}` }))
    await expect(canvas.getByRole('heading', { name: `Likely in ${next}` })).toBeVisible()
    await userEvent.click(canvas.getByRole('button', { name: `Show ${monthNames[currentMonth()]}` }))
    await expect(canvas.getByRole('heading', { name: 'Likely now' })).toBeVisible()
  },
}

export const ShowAll: Story = {
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.queryByRole('button', { name: /Smew/ })).toBeNull()
    await userEvent.click(canvas.getByRole('button', { name: /Show all/ }))
    await expect(canvas.getByRole('button', { name: /Smew/ })).toBeInTheDocument()
    await expect(canvas.getByRole('button', { name: 'Show fewer' })).toBeInTheDocument()
  },
}

export const NoneThisMonth: Story = {
  args: { birds: storyBirds.map((bird) => ({ ...bird, monthlyFrequency: Array<number>(12).fill(0) })) },
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/Nobody has reported a bird here/)).toBeVisible()
  },
}

export const Dark: Story = { globals: { theme: 'dark' } }

export const Phone: Story = { globals: { viewport: { value: 'phone' } } }
