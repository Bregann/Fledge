import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect, fn } from 'storybook/test'
import TripChangeItem from './TripChangeItem'

const meta = {
  component: TripChangeItem,
  args: { change: { bird: { code: 'goosander', state: 'Seen', foundAt: '2026-12-23T11:00:00Z', reserveId: 1, photo: null }, what: 'New here: seen' }, name: 'Goosander', onPress: fn() },
} satisfies Meta<typeof TripChangeItem>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByText('New here: seen')).toBeVisible()
    await userEvent.click(canvas.getByRole('button', { name: /Goosander/ }))
    await expect(args.onPress).toHaveBeenCalledOnce()
  },
}

export const Dark: Story = { globals: { theme: 'dark' } }
