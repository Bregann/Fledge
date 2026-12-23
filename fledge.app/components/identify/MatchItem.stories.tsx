import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect, fn } from 'storybook/test'
import { storyBirds } from '../../.storybook/world/birds'
import MatchItem from './MatchItem'

const meta = { component: MatchItem, args: { bird: storyBirds[2], isNew: true, onPress: fn() } } satisfies Meta<typeof MatchItem>

export default meta
type Story = StoryObj<typeof meta>

export const New: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByText('New')).toBeVisible()
    await userEvent.click(canvas.getByRole('button', { name: /Coot/ }))
    await expect(args.onPress).toHaveBeenCalledOnce()
  },
}

export const FoundBefore: Story = {
  args: { isNew: false },
  play: async ({ canvas }) => {
    await expect(canvas.queryByText('New')).toBeNull()
  },
}

export const Dark: Story = { globals: { theme: 'dark' } }
