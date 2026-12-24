import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import AppIcon from './AppIcon'

const meta = { component: AppIcon, args: { size: 160 } } satisfies Meta<typeof AppIcon>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Small: Story = { args: { size: 48 } }

export const Dark: Story = { globals: { theme: 'dark' } }
