import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect } from 'storybook/test'
import ReserveProgress from './ReserveProgress'

const meta = { component: ReserveProgress, args: { progress: { seen: 24, heard: 7, total: 70 } } } satisfies Meta<typeof ReserveProgress>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText('31')).toBeVisible()
    await expect(canvas.getByText('of 70 birds')).toBeVisible()
    await expect(canvas.getByText('39').parentElement).toHaveTextContent('39 still to find')
  },
}

export const NotStarted: Story = { args: { progress: { seen: 0, heard: 0, total: 70 } } }

export const Dark: Story = { globals: { theme: 'dark' } }

export const Phone: Story = { globals: { viewport: { value: 'phone' } } }
