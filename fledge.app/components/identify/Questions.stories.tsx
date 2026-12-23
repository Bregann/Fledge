import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { useState } from 'react'
import { expect, fn } from 'storybook/test'
import { listChoices, nothingNoticed } from '@/helpers/ui/identifyHelper'
import { storyLooks } from '../../.storybook/world/birds'
import Questions from './Questions'

const meta = {
  component: Questions,
  args: { choices: listChoices(storyLooks), noticed: nothingNoticed, onChange: fn() },
  render: function Render(args) {
    const [noticed, setNoticed] = useState(args.noticed)

    const change: typeof args.onChange = (next) => {
      setNoticed(next)
      args.onChange(next)
    }

    return <Questions {...args} noticed={noticed} onChange={change} />
  },
} satisfies Meta<typeof Questions>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    // None of these birds nest on cliffs
    await expect(canvas.queryByRole('button', { name: 'Cliffs' })).toBeNull()

    // One place at a time, but as many colours as they like
    await userEvent.click(canvas.getByRole('button', { name: 'Reeds' }))
    await userEvent.click(canvas.getByRole('button', { name: 'On the water' }))
    await userEvent.click(canvas.getByRole('button', { name: 'Black' }))
    await userEvent.click(canvas.getByRole('button', { name: 'White' }))
    await expect(args.onChange).toHaveBeenLastCalledWith({ size: null, place: 'Water', action: null, colours: ['Black', 'White'] })

    await userEvent.click(canvas.getByRole('button', { name: 'On the water' }))
    await userEvent.click(canvas.getByRole('button', { name: 'Black' }))
    await expect(args.onChange).toHaveBeenLastCalledWith({ size: null, place: null, action: null, colours: ['White'] })
  },
}

export const Phone: Story = { globals: { viewport: { value: 'phone' } } }
