import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect } from 'storybook/test'
import SendStatus from './SendStatus'

const meta = { component: SendStatus, args: { waitingCount: 1, isCutOff: true, problem: null } } satisfies Meta<typeof SendStatus>

export default meta
type Story = StoryObj<typeof meta>

export const NoSignal: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('status')).toHaveTextContent(/No signal\. Everything's saved on this device/)
  },
}

/** About to be sent, which takes a moment */
export const Sending: Story = {
  args: { isCutOff: false },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('status')).toBeNull()
  },
}

export const Refused: Story = {
  args: { problem: 'Some of those birds are not in Fledge' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('status')).toHaveTextContent(/couldn't take it: Some of those birds.*delete the photo/)
  },
}

export const Dark: Story = { globals: { theme: 'dark' } }
