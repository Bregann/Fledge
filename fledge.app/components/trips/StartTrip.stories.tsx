import { listReserves } from '@/helpers/ui/reserveListHelper'
import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { useState } from 'react'
import { expect, fn } from 'storybook/test'
import { storyReserves } from '../../.storybook/world/reserves'
import StartTrip from './StartTrip'

const meta = {
  component: StartTrip,
  args: { items: listReserves(storyReserves, '', null), search: '', locating: false, onSearchChange: fn(), onLocate: fn(), onStart: fn() },
} satisfies Meta<typeof StartTrip>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: function Render(args) {
    const [search, setSearch] = useState('')
    return <StartTrip {...args} items={listReserves(storyReserves, search, null)} search={search} onSearchChange={setSearch} />
  },
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.queryByRole('button', { name: /Minsmere/ })).toBeNull()
    await userEvent.click(canvas.getByRole('button', { name: 'Reserves near me' }))
    await expect(args.onLocate).toHaveBeenCalledOnce()
    await userEvent.type(canvas.getByRole('textbox'), 'mins')
    await userEvent.click(canvas.getByRole('button', { name: /Minsmere/ }))
    await expect(args.onStart).toHaveBeenCalledWith(storyReserves[5])
  },
}

export const NearMe: Story = {
  args: { items: listReserves(storyReserves, '', [-1.3, 53.74]) },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('button', { name: /mile/ })[0]).toHaveTextContent('Fairburn Ings')
  },
}

export const NoneFound: Story = {
  args: { items: [], search: 'narnia' },
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/No reserve matches “narnia”/)).toBeVisible()
  },
}

export const Locating: Story = { args: { locating: true } }

export const Dark: Story = { args: { items: listReserves(storyReserves, '', [-1.3, 53.74]) }, globals: { theme: 'dark' } }

export const Phone: Story = { globals: { viewport: { value: 'phone' } } }
