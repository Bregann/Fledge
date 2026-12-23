import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect, fn } from 'storybook/test'
import MapSearchBar from './MapSearchBar'

const meta = {
  component: MapSearchBar,
  args: { search: '', locating: false, onSearchChange: fn(), onLocate: fn(), onOpenAccount: fn() },
  globals: { viewport: { value: 'phone' } },
} satisfies Meta<typeof MapSearchBar>

export default meta
type Story = StoryObj<typeof meta>

export const Phone: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.type(canvas.getByLabelText('Find a reserve by name or county'), 'm')
    await expect(args.onSearchChange).toHaveBeenCalledWith('m')
    await userEvent.click(canvas.getByRole('button', { name: 'Reserves near me' }))
    await expect(args.onLocate).toHaveBeenCalledOnce()
    await userEvent.click(canvas.getByRole('button', { name: 'Your account' }))
    await expect(args.onOpenAccount).toHaveBeenCalledOnce()
  },
}

export const Searching: Story = {
  args: { search: 'mins' },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Clear the search' }))
    await expect(args.onSearchChange).toHaveBeenCalledWith('')
  },
}

export const Locating: Story = { args: { locating: true } }

/** The account button is in the rail instead */
export const Desktop: Story = { args: { onOpenAccount: undefined }, globals: { viewport: { value: 'desktop' } } }

export const Dark: Story = { args: { search: 'mins' }, globals: { theme: 'dark', viewport: { value: 'phone' } } }
