import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import PositionDot from './PositionDot'

const meta = { component: PositionDot } satisfies Meta<typeof PositionDot>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Dark: Story = { globals: { theme: 'dark' } }
