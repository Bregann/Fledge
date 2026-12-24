import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect, fn } from 'storybook/test'
import { storyFound } from '../../.storybook/world/trips'
import StatItem from './StatItem'

const meta = {
  component: StatItem,
  args: { name: 'Minsmere', detail: '38 different birds', value: '12 trips', onPress: fn() },
} satisfies Meta<typeof StatItem>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Minsmere 38 different birds 12 trips' }))
    await expect(args.onPress).toHaveBeenCalledOnce()
  },
}

export const Bird: Story = { args: { name: 'Robin', detail: 'On 12 trips', value: '47', bird: storyFound.get('robin') } }

export const LongName: Story = {
  args: { name: 'Montrose Basin Wildlife Reserve', detail: 'Most different birds on one trip, 23 December 2025', value: '103 birds' },
  globals: { viewport: { value: 'phone' } },
}

export const Dark: Story = { args: Bird.args, globals: { theme: 'dark' } }
