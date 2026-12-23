import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect } from 'storybook/test'
import TextField from './TextField'

const meta = { component: TextField, args: { label: 'Username' } } satisfies Meta<typeof TextField>

export default meta
type Story = StoryObj<typeof meta>

export const Empty: Story = {
  play: async ({ canvas, userEvent }) => {
    const field = canvas.getByLabelText('Username')
    await userEvent.type(field, 'wren')
    await expect(field).toHaveValue('wren')
  },
}

export const Filled: Story = { args: { value: 'wren' } }

export const WithHint: Story = { args: { label: 'Password', hint: 'At least 8 characters' } }

export const Dark: Story = { args: { value: 'wren' }, globals: { theme: 'dark' } }
