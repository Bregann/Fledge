import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import BadgeMark from './BadgeMark'

const meta = { component: BadgeMark, args: { level: 'Bronze', size: 84 } } satisfies Meta<typeof BadgeMark>

export default meta
type Story = StoryObj<typeof meta>

export const Bronze: Story = {}

export const Silver: Story = { args: { level: 'Silver' } }

export const Gold: Story = { args: { level: 'Gold' } }

export const SmallDark: Story = { args: { level: 'Gold', size: 36 }, globals: { theme: 'dark' } }
