import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect, fn } from 'storybook/test'
import PhoneTabBar from './PhoneTabBar'

const meta = {
  component: PhoneTabBar,
  args: { active: 'map', bottomInset: 0, onNavigate: fn() },
  globals: { viewport: { value: 'phone' } },
} satisfies Meta<typeof PhoneTabBar>

export default meta
type Story = StoryObj<typeof meta>

export const Map: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByRole('tab', { name: 'Map' })).toHaveAttribute('aria-selected', 'true')
    await userEvent.click(canvas.getByRole('tab', { name: 'Collection' }))
    await expect(args.onNavigate).toHaveBeenCalledWith('collection')
  },
}

export const Dark: Story = { globals: { theme: 'dark', viewport: { value: 'phone' } } }

/** Room for the home bar on phones without a button */
export const WithInset: Story = { args: { bottomInset: 24 } }
