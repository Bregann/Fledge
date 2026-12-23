import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect } from 'storybook/test'
import { storyReserve } from '../../.storybook/world/reserves'
import ReserveDetails from './ReserveDetails'

const meta = { component: ReserveDetails, args: { reserve: storyReserve } } satisfies Meta<typeof ReserveDetails>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText('286 hectares')).toBeVisible()
    await expect(canvas.getByRole('button', { name: 'Website' })).toBeVisible()
  },
}

/** Not every reserve has these on OpenStreetMap */
export const NoOperatorOrWebsite: Story = {
  args: { reserve: { ...storyReserve, operator: null, website: null } },
  play: async ({ canvas }) => {
    await expect(canvas.queryByText('Looked after by')).toBeNull()
    await expect(canvas.queryByRole('button', { name: 'Website' })).toBeNull()
  },
}

export const Dark: Story = { globals: { theme: 'dark' } }

export const Phone: Story = { globals: { viewport: { value: 'phone' } } }
