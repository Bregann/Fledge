import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect, fn } from 'storybook/test'
import ModelDownload from './ModelDownload'

const meta = { component: ModelDownload, args: { size: 68507118, state: 'needed', downloaded: 0, onDownload: fn() } } satisfies Meta<typeof ModelDownload>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByText(/After that it works without signal/)).toBeVisible()
    await userEvent.click(canvas.getByRole('button', { name: 'Download 69 MB' }))
    await expect(args.onDownload).toHaveBeenCalledOnce()
  },
}

export const Downloading: Story = {
  args: { state: 'downloading', downloaded: 0.4 },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('progressbar', { name: 'Download' })).toHaveAttribute('aria-valuenow', '40')
    await expect(canvas.getByText('28 of 69 MB. Keep this page open.')).toBeVisible()
    await expect(canvas.queryByRole('button')).toBeNull()
  },
}

export const Failed: Story = {
  args: { state: 'failed' },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Try again' }))
    await expect(args.onDownload).toHaveBeenCalledOnce()
  },
}

export const Dark: Story = { args: Downloading.args, globals: { theme: 'dark' } }
