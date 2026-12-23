import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import ReserveFact from './ReserveFact'

const meta = { component: ReserveFact, args: { label: 'Looked after by', value: 'RSPB' } } satisfies Meta<typeof ReserveFact>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** Wraps under the label rather than squashing it */
export const LongValue: Story = {
  args: { value: 'Scottish Wildlife Trust and Aberdeenshire Council' },
  globals: { viewport: { value: 'phone' } },
}
