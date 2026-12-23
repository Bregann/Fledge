import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect, fn } from 'storybook/test'
import AccountPanel from './AccountPanel'

const meta = {
  component: AccountPanel,
  args: { username: 'wren', themePreference: 'light', signingOut: false, onThemeChange: fn(), onOpenCredits: fn(), onSignOut: fn() },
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

export const Dark: Story = { args: { themePreference: 'dark' }, globals: { theme: 'dark' } }

export const Phone: Story = { globals: { viewport: { value: 'phone' } } }
