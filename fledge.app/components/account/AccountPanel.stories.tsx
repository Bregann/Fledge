import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect, fn } from 'storybook/test'
import AccountPanel from './AccountPanel'

const meta = {
  component: AccountPanel,
  args: { username: 'wren', waitingCount: 0, themePreference: 'light', signingOut: false, onThemeChange: fn(), onOpenCredits: fn(), onSignOut: fn(), onDeleteAccount: fn() },
} satisfies Meta<typeof AccountPanel>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByText('wren')).toBeVisible()
    await userEvent.click(canvas.getByRole('radio', { name: 'Same as device' }))
    await expect(args.onThemeChange).toHaveBeenCalledWith('system')
    await userEvent.click(canvas.getByRole('button', { name: 'Credits' }))
    await expect(args.onOpenCredits).toHaveBeenCalledOnce()
    await userEvent.click(canvas.getByRole('button', { name: 'Sign out' }))
    await expect(args.onSignOut).toHaveBeenCalledOnce()
  },
}

export const DeletingAccount: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Delete account' }))
    await expect(canvas.getByRole('alert')).toHaveTextContent(/Your trips, photos and collection go too/)
    await expect(args.onDeleteAccount).not.toHaveBeenCalled()
    await userEvent.click(canvas.getByRole('button', { name: 'Delete it' }))
    await expect(args.onDeleteAccount).toHaveBeenCalledOnce()
  },
}

export const TripsWaiting: Story = {
  args: { waitingCount: 2 },
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/2 changes to your trips are still only on this device/)).toBeVisible()
  },
}

export const Admin: Story = {
  args: { onAddReserve: fn() },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Add a reserve' }))
    await expect(args.onAddReserve).toHaveBeenCalledOnce()
  },
}

export const Dark: Story = { args: { themePreference: 'dark' }, globals: { theme: 'dark' } }

export const Phone: Story = { globals: { viewport: { value: 'phone' } } }
