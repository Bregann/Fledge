import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect, fn } from 'storybook/test'
import { storySets } from '../../.storybook/world/birds'
import { storyFound } from '../../.storybook/world/trips'
import SetItem from './SetItem'

const [bird] = storyFound.values()

const meta = { component: SetItem, args: { progress: { set: storySets[0], found: new Map([['teal', bird]]) }, onPress: fn() } } satisfies Meta<typeof SetItem>

export default meta
type Story = StoryObj<typeof meta>

export const Started: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByText('1 of 5 birds')).toBeVisible()
    await expect(canvas.getByText('October to March')).toBeVisible()
    await userEvent.click(canvas.getByRole('button', { name: /Winter wildfowl/ }))
    await expect(args.onPress).toHaveBeenCalledOnce()
  },
}

export const Finished: Story = {
  args: { progress: { set: storySets[1], found: new Map([['robin', bird], ['wren', bird]]) } },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('All 2 birds')).toBeVisible()
  },
}

export const Dark: Story = { globals: { theme: 'dark' } }
