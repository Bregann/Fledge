import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { notificationHelper } from '@/helpers/ui/notificationHelper'
import { expect } from 'storybook/test'
import ToastHost from './ToastHost'

const meta = { component: ToastHost } satisfies Meta<typeof ToastHost>

export default meta
type Story = StoryObj<typeof meta>

export const Success: Story = {
  play: async ({ canvas }) => {
    notificationHelper.success('Trip saved')
    await expect(await canvas.findByText('Trip saved')).toBeVisible()
  },
}

export const Error: Story = {
  play: async ({ canvas }) => {
    notificationHelper.error('Can\'t reach Fledge')
    await expect(await canvas.findByText('Can\'t reach Fledge')).toBeVisible()
  },
}

/** Only the last three show at once */
export const Several: Story = {
  play: async ({ canvas }) => {
    ['Teal added', 'Wigeon added', 'Kingfisher added', 'Trip saved'].forEach((message) => notificationHelper.success(message))
    await expect(await canvas.findByText('Trip saved')).toBeVisible()
    await expect(canvas.queryByText('Teal added')).toBeNull()
  },
}
