import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { View } from 'react-native'
import { expect, fn } from 'storybook/test'
import { storyReserve, storyReserves } from '../../.storybook/world/reserves'
import ReserveMap from './ReserveMap'

const meta = {
  component: ReserveMap,
  args: {
    reserves: storyReserves, progress: new Map([[5, { photographed: 2, seen: 10, heard: 3, found: 15, total: 40 }]]), selectedId: null, boundary: null, position: null, focus: null, onFocusChange: fn(), onSelect: fn(), onPressMap: fn(),
  },
  decorators: [(Story) => <View style={{ height: 760 }}><Story /></View>],
} satisfies Meta<typeof ReserveMap>

export default meta
type Story = StoryObj<typeof meta>

/** The whole UK, with the Yorkshire reserves close enough together to share a pin */
export const Uk: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(await canvas.findByRole('button', { name: 'Loch Garten, 15 of 40 birds' }))
    await expect(args.onSelect).toHaveBeenCalledWith(storyReserves[4])
    await expect(args.onPressMap).not.toHaveBeenCalled()

    await userEvent.click(canvas.getAllByRole('button', { name: /reserves\. Zoom in/ })[0])
    await expect(args.onFocusChange).toHaveBeenCalledOnce()
  },
}

/** One that's been picked gets its own pin, however crowded it is there */
export const Selected: Story = {
  args: { selectedId: 3, boundary: storyReserve.boundary, position: [-1.55, 53.8] },
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole('button', { name: 'Fairburn Ings' })).toHaveAttribute('aria-pressed', 'true')
    await expect(canvas.getByRole('img', { name: 'Where you are' })).toBeInTheDocument()
  },
}

export const Dark: Story = { args: { selectedId: 6 }, globals: { theme: 'dark' } }
