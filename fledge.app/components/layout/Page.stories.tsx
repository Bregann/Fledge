import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import StateView from '@/components/common/StateView'
import { expect } from 'storybook/test'
import { worldActions } from '../../.storybook/world/world'
import Page from './Page'

const meta = {
  component: Page,
  args: { title: 'Collection', children: <StateView kind="empty" /> },
} satisfies Meta<typeof Page>

export default meta
type Story = StoryObj<typeof meta>

export const PhoneTab: Story = {
  globals: { viewport: { value: 'phone' } },
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole('heading', { name: 'Collection' })).toBeVisible()
    await userEvent.click(canvas.getByRole('button', { name: 'Your account' }))
    await expect(worldActions.router.push).toHaveBeenCalledWith('/account')
  },
}

/** The rail has the account button instead */
export const DesktopTab: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('button', { name: 'Your account' })).toBeNull()
  },
}

export const StackPage: Story = {
  args: { title: 'Account', kind: 'stack' },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Back' }))
    await expect(worldActions.router.back).toHaveBeenCalledOnce()
  },
}
