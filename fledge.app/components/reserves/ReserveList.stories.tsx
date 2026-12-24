import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { listReserves } from '@/helpers/ui/reserveListHelper'
import { View } from 'react-native'
import { expect, fn } from 'storybook/test'
import { storyReserves } from '../../.storybook/world/reserves'
import ReserveList from './ReserveList'

const meta = {
  component: ReserveList,
  args: { items: listReserves(storyReserves, '', null), search: '', onSelect: fn() },
  decorators: [(Story) => <View style={{ height: 600, maxWidth: 420 }}><Story /></View>],
} satisfies Meta<typeof ReserveList>

export default meta
type Story = StoryObj<typeof meta>

export const ByName: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByRole('heading', { name: 'Reserves' })).toBeVisible()
    await userEvent.click(canvas.getByRole('button', { name: /Minsmere/ }))
    await expect(args.onSelect).toHaveBeenCalledWith(storyReserves[5])
  },
}

export const Nearest: Story = {
  args: { items: listReserves(storyReserves, '', [-1.55, 53.8]) },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { name: 'Nearest reserves' })).toBeVisible()
    await expect(canvas.getAllByRole('button')[0]).toHaveTextContent("St Aidan's")
  },
}

export const NoneFound: Story = { args: { items: [], search: 'puffin' } }

/** Straight after the server's first start */
export const NotImported: Story = { args: { items: [] } }

/** The admin can add one that's missing */
export const Admin: Story = {
  args: { onAdd: fn() },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Add a reserve' }))
    await expect(args.onAdd).toHaveBeenCalledOnce()
  },
}

export const AdminNoneFound: Story = { args: { items: [], search: 'strumpshaw', onAdd: fn() } }

export const Dark: Story = { args: { items: listReserves(storyReserves, '', [-1.55, 53.8]) }, globals: { theme: 'dark' } }

/** A filter on the map left none */
export const NoneForFilter: Story = {
  args: { items: [], emptyMessage: "You've been to every reserve here!" },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("You've been to every reserve here!")).toBeVisible()
  },
}
