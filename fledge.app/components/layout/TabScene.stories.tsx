import Button from '@/components/common/Button'
import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect, fn } from 'storybook/test'
import TabScene from './TabScene'

const meta = { component: TabScene, args: { isFocused: true, children: <Button label="Start a trip" onPress={fn()} /> } } satisfies Meta<typeof TabScene>

export default meta
type Story = StoryObj<typeof meta>

export const Focused: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Start a trip' })).toBeVisible()
  },
}

export const Left: Story = {
  args: { isFocused: false },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('button')).toBeNull()
  },
}
