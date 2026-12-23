import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { nameFromCode } from '@/helpers/ui/birdNameHelper'
import { expect, fn } from 'storybook/test'
import { storyLookalikes } from '../../.storybook/world/birds'
import LookalikeItem from './LookalikeItem'

const meta = { component: LookalikeItem, args: { pair: storyLookalikes[0], birdName: nameFromCode, onPress: fn() } } satisfies Meta<typeof LookalikeItem>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByText('Check: the face')).toBeVisible()
    await userEvent.click(canvas.getByRole('button', { name: /Tufted duck or goldeneye\?/ }))
    await expect(args.onPress).toHaveBeenCalledOnce()
  },
}

/** On the first bird's own page */
export const OnlySecond: Story = {
  args: { onlySecond: true },
  play: async ({ canvas }) => {
    await expect(canvas.queryByText(/Tufted duck/)).toBeNull()
  },
}

export const DarkPhone: Story = { globals: { theme: 'dark', viewport: { value: 'phone' } } }
