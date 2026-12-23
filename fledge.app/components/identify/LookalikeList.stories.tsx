import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { nameFromCode } from '@/helpers/ui/birdNameHelper'
import { expect, fn } from 'storybook/test'
import { storyLookalikes } from '../../.storybook/world/birds'
import LookalikeList from './LookalikeList'

const meta = {
  component: LookalikeList,
  args: { title: 'Hard to tell apart?', pairs: storyLookalikes, birdName: nameFromCode, onSelect: fn() },
} satisfies Meta<typeof LookalikeList>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: /Robin or wren\?/ }))
    await expect(args.onSelect).toHaveBeenCalledWith(storyLookalikes[1])
  },
}

export const None: Story = {
  args: { pairs: [] },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('heading')).toBeNull()
  },
}

export const Dark: Story = { globals: { theme: 'dark' } }
