import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect, fn } from 'storybook/test'
import RailButton from './RailButton'

const meta = {
  component: RailButton,
  args: { icon: 'collection', label: 'Collection', active: false, onPress: fn() },
} satisfies Meta<typeof RailButton>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('link', { name: 'Collection' }))
    await expect(args.onPress).toHaveBeenCalledOnce()
  },
}

/** The page you're on */
export const Active: Story = {
  args: { active: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: 'Collection' })).toHaveAttribute('aria-current', 'page')
  },
}

export const ActiveDark: Story = { args: { active: true }, globals: { theme: 'dark' } }
