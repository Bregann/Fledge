import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { View } from 'react-native'
import { expect, fn } from 'storybook/test'
import IconRail from './IconRail'

const meta = {
  component: IconRail,
  args: { active: 'map', accountActive: false, onNavigate: fn(), onOpenAccount: fn() },
  decorators: [(Story) => <View style={{ height: 600, flexDirection: 'row' }}><Story /></View>],
} satisfies Meta<typeof IconRail>

export default meta
type Story = StoryObj<typeof meta>

export const Map: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByRole('navigation', { name: 'Main' })).toBeVisible()
    await userEvent.click(canvas.getByRole('link', { name: 'Trip' }))
    await expect(args.onNavigate).toHaveBeenCalledWith('trip')
    await userEvent.click(canvas.getByRole('link', { name: 'Account' }))
    await expect(args.onOpenAccount).toHaveBeenCalledOnce()
  },
}

export const Account: Story = { args: { active: null, accountActive: true } }

export const Dark: Story = { globals: { theme: 'dark' } }
