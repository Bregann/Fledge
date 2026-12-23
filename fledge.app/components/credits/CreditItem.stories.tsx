import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect } from 'storybook/test'
import CreditItem from './CreditItem'

const meta = {
  component: CreditItem,
  args: { credit: { title: 'Kingfisher', detail: 'Jenny Wren, CC BY 4.0', url: 'https://example.com/photos/1' } },
} satisfies Meta<typeof CreditItem>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: /Kingfisher/ })).toBeVisible()
    await expect(canvas.getByText('Jenny Wren, CC BY 4.0')).toBeVisible()
  },
}

export const NoDetail: Story = { args: { credit: { title: 'OpenFreeMap', url: 'https://example.com' } } }

export const Dark: Story = { globals: { theme: 'dark' } }
