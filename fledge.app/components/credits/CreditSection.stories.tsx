import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect } from 'storybook/test'
import CreditSection from './CreditSection'

const meta = {
  component: CreditSection,
  args: {
    title: 'Bird records',
    intro: 'The bird lists are made from records that people have shared.',
    credits: [{ title: 'Garden counts', url: 'https://example.com/1' }, { title: 'Wetland counts', url: 'https://example.com/2' }],
  },
} satisfies Meta<typeof CreditSection>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { name: 'Bird records' })).toBeVisible()
    await expect(canvas.getAllByRole('link')).toHaveLength(2)
  },
}

/** Before any bird list has been made */
export const NoCredits: Story = {
  args: { credits: [] },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('link')).toBeNull()
  },
}

export const Dark: Story = { globals: { theme: 'dark' } }

export const Phone: Story = { globals: { viewport: { value: 'phone' } } }
