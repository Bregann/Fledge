import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect, fn } from 'storybook/test'
import { storySets } from '../../.storybook/world/birds'
import SetList from './SetList'

const meta = {
  component: SetList,
  args: { title: 'In season now', hint: 'Birds to find at one time of year', sets: storySets.map((set) => ({ set, found: new Map() })), onSelect: fn() },
} satisfies Meta<typeof SetList>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: /Spring song/ }))
    await expect(args.onSelect).toHaveBeenCalledWith(storySets[1])
  },
}

export const None: Story = {
  args: { sets: [] },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('heading')).toBeNull()
  },
}
