import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { View } from 'react-native'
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

export const Identify: Story = { args: { active: 'identify' } }

/** The narrowest phones, where every label still has to fit */
export const Narrow: Story = {
  args: { active: 'collection' },
  decorators: [(Story) => <View style={{ width: 320 }}><Story /></View>],
  play: async ({ canvas }) => {
    for (const tab of canvas.getAllByRole('tab')) {
      await expect(tab.scrollWidth).toBeLessThanOrEqual(tab.clientWidth)
    }
  },
}

export const Dark: Story = { globals: { theme: 'dark', viewport: { value: 'phone' } } }

/** Room for the home bar on phones without a button */
export const WithInset: Story = { args: { bottomInset: 24 } }
