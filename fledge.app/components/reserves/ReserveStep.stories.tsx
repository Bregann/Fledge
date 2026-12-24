import Button from '@/components/common/Button'
import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { View } from 'react-native'
import { expect, fn } from 'storybook/test'
import { storyAreas } from '../../.storybook/world/reserves'
import AreaPicker from './AreaPicker'
import ReserveStep from './ReserveStep'

const meta = {
  component: ReserveStep,
  args: { title: 'Add a reserve', message: 'Move the map until the cross is on the reserve.', onBack: fn(), footer: <Button label="It's here" variant="primary" size="large" onPress={fn()} /> },
  decorators: [(Story) => <View style={{ height: 600, paddingTop: 22 }}><Story /></View>],
} satisfies Meta<typeof ReserveStep>

export default meta
type Story = StoryObj<typeof meta>

export const Desktop: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByRole('heading', { name: 'Add a reserve' })).toBeVisible()
    await userEvent.click(canvas.getByRole('button', { name: 'Back' }))
    await expect(args.onBack).toHaveBeenCalledOnce()
  },
}

/** The button stays in sight */
export const LongPhone: Story = {
  args: { children: <AreaPicker areas={[...storyAreas, ...storyAreas.map((area) => ({ ...area, osm: `${area.osm}0` }))]} value={{ osm: 'way/1' }} onChange={fn()} /> },
  globals: { viewport: { value: 'phone' } },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: "It's here" })).toBeVisible()
  },
}

export const Dark: Story = { globals: { theme: 'dark', viewport: { value: 'phone' } } }
