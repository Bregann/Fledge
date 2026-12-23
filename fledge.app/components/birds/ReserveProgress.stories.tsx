import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect } from 'storybook/test'
import ReserveProgress from './ReserveProgress'

const meta = { component: ReserveProgress, args: { progress: { photographed: 5, seen: 19, heard: 7, found: 31, total: 70 } } } satisfies Meta<typeof ReserveProgress>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText('31')).toBeVisible()
    await expect(canvas.getByText('of 70 birds')).toBeVisible()
    await expect(canvas.getByText('5').parentElement).toHaveTextContent('5 photographed')
    await expect(canvas.getByText('39').parentElement).toHaveTextContent('39 still to find')
  },
}

/** Photos aren't mentioned until there's one, as they're never needed */
export const NotStarted: Story = {
  args: { progress: { photographed: 0, seen: 0, heard: 0, found: 0, total: 70 } },
  play: async ({ canvas }) => {
    await expect(canvas.queryByText(/photographed/)).toBeNull()
  },
}

export const Dark: Story = { globals: { theme: 'dark' } }

export const Phone: Story = { globals: { viewport: { value: 'phone' } } }
