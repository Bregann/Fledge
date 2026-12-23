import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect, fn } from 'storybook/test'
import { storyReserves } from '../../.storybook/world/reserves'
import ReserveListItem from './ReserveListItem'

const meta = {
  component: ReserveListItem,
  args: { item: { reserve: storyReserves[2], miles: 9.64 }, onPress: fn() },
} satisfies Meta<typeof ReserveListItem>

export default meta
type Story = StoryObj<typeof meta>

export const WithDistance: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByText('9.6 miles')).toBeVisible()
    await userEvent.click(canvas.getByRole('button', { name: /Fairburn Ings/ }))
    await expect(args.onPress).toHaveBeenCalledOnce()
  },
}

export const WithoutDistance: Story = { args: { item: { reserve: storyReserves[2], miles: null } } }
