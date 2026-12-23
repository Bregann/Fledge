import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect, fn } from 'storybook/test'
import Button from './Button'

const meta = {
  component: Button,
  args: { label: 'Start a trip', icon: 'trip', onPress: fn() },
} satisfies Meta<typeof Button>

export default meta
type Story = StoryObj<typeof meta>

export const Primary: Story = {
  args: { variant: 'primary' },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Start a trip' }))
    await expect(args.onPress).toHaveBeenCalledOnce()
  },
}

export const Soft: Story = { args: { variant: 'soft' } }

export const Large: Story = { args: { variant: 'primary', size: 'large', label: 'Sign in', icon: undefined } }

export const Dark: Story = { args: { variant: 'primary' }, globals: { theme: 'dark' } }

export const Loading: Story = { args: { variant: 'primary', loading: true } }

export const Disabled: Story = {
  args: { variant: 'primary', disabled: true },
  play: async ({ args, canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Start a trip' })).toHaveAttribute('aria-disabled', 'true')
    await expect(args.onPress).not.toHaveBeenCalled()
  },
}

/** For the full blue page */
export const Event: Story = { args: { variant: 'event', label: 'Add your photo', icon: 'camera' } }

export const EventPlain: Story = { args: { variant: 'eventPlain', label: 'Back to the trip' } }
