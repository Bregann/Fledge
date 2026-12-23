import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { Text } from 'react-native'
import { expect, waitFor } from 'storybook/test'
import { worldActions } from '../../.storybook/world/world'
import AppShell from './AppShell'

const meta = { component: AppShell, args: { children: <Text>The page</Text> } } satisfies Meta<typeof AppShell>

export default meta
type Story = StoryObj<typeof meta>

export const Desktop: Story = {
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole('link', { name: 'Map' })).toHaveAttribute('aria-current', 'page')
    await expect(canvas.queryByRole('tablist')).toBeNull()
    await userEvent.click(canvas.getByRole('link', { name: 'Collection' }))
    await expect(worldActions.router.navigate).toHaveBeenCalledWith('/collection')
  },
}

export const Phone: Story = {
  globals: { viewport: { value: 'phone' } },
  parameters: { world: { route: { pathname: '/trip' } } },
  play: async ({ canvas }) => {
    // The window can take a moment to shrink to a phone's
    await expect(await canvas.findByRole('tab', { name: 'Trip' })).toHaveAttribute('aria-selected', 'true')
    await expect(canvas.queryByRole('navigation')).toBeNull()
  },
}

/** Nothing around the sign-in page */
export const SignedOut: Story = {
  parameters: { world: { user: null } },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('The page')).toBeVisible()
    await expect(canvas.queryByRole('navigation')).toBeNull()
  },
}

/** A new bird has the phone to itself */
export const NewBird: Story = {
  args: { children: null },
  globals: { viewport: { value: 'phone' } },
  parameters: { world: { route: { pathname: '/found' } } },
  play: async ({ canvas }) => {
    await waitFor(() => expect(canvas.queryByRole('tablist')).toBeNull())
  },
}
