import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { View } from 'react-native'
import { expect, fn } from 'storybook/test'
import { storyAreas } from '../../.storybook/world/reserves'
import AreaPicker from './AreaPicker'

const meta = {
  component: AreaPicker,
  args: { areas: storyAreas, value: { osm: 'way/1' }, onChange: fn() },
  decorators: [(Story) => <View style={{ maxWidth: 380, gap: 16 }}><Story /></View>],
} satisfies Meta<typeof AreaPicker>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByRole('radio', { name: /Strumpshaw Fen/ })).toBeChecked()
    await expect(canvas.getByRole('radio', { name: /Already in Fledge/ })).toHaveAttribute('aria-disabled', 'true')
    await userEvent.click(canvas.getByRole('radio', { name: /Rockland Broad/ }))
    await expect(args.onChange).toHaveBeenCalledWith({ osm: 'relation/3' })
    await userEvent.click(canvas.getByRole('radio', { name: /A circle/ }))
    await expect(args.onChange).toHaveBeenLastCalledWith({ circle: 'medium' })
  },
}

export const Circle: Story = {
  args: { value: { circle: 'medium' } },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('radio', { name: 'Large' }))
    await expect(args.onChange).toHaveBeenCalledWith({ circle: 'large' })
  },
}

/** OpenStreetMap has nothing there, or didn't answer */
export const NoAreas: Story = { args: { areas: [], value: { circle: 'medium' } } }

export const Dark: Story = { globals: { theme: 'dark' } }
