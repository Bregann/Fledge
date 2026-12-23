import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { nameFromCode } from '@/helpers/ui/birdNameHelper'
import { expect, fn } from 'storybook/test'
import { storyUnsure } from '../../.storybook/world/trips'
import UnsureList from './UnsureList'

const meta = { component: UnsureList, args: { unsure: storyUnsure, birdName: nameFromCode, onSelect: fn() } } satisfies Meta<typeof UnsureList>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByText('Brown, pigeon-sized, on the water')).toBeVisible()
    await userEvent.click(canvas.getByRole('button', { name: /Tufted duck or goldeneye/ }))
    await expect(args.onSelect).toHaveBeenCalledWith(storyUnsure[1])
  },
}

export const None: Story = {
  args: { unsure: [] },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('heading')).toBeNull()
  },
}

export const Dark: Story = { globals: { theme: 'dark' } }

export const Phone: Story = { globals: { viewport: { value: 'phone' } } }
