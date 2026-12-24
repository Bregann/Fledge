import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect, fn } from 'storybook/test'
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

/** Added with a circle, as nobody has drawn it on OpenStreetMap */
export const RoughArea: Story = {
  args: { reserve: { ...storyReserve, isRoughArea: true, website: null } },
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/only roughly where it is/)).toBeVisible()
    await expect(canvas.queryByText('Size')).toBeNull()
  },
}

export const Admin: Story = {
  args: { onEdit: fn() },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Edit reserve' }))
    await expect(args.onEdit).toHaveBeenCalledOnce()
  },
}

export const Dark: Story = { globals: { theme: 'dark' } }

export const Phone: Story = { globals: { viewport: { value: 'phone' } } }
