import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect, fn } from 'storybook/test'
import ReserveForm from './ReserveForm'

const meta = {
  component: ReserveForm,
  args: { initial: { name: 'Strumpshaw Fen', county: 'Norfolk', operator: 'RSPB' }, saveLabel: 'Add reserve', saving: false, onSave: fn() },
} satisfies Meta<typeof ReserveForm>

export default meta
type Story = StoryObj<typeof meta>

export const FilledIn: Story = {
  play: async ({ args, canvas, userEvent }) => {
    const name = canvas.getByLabelText('Name')
    await userEvent.clear(name)
    await expect(canvas.getByRole('button', { name: 'Add reserve' })).toBeDisabled()
    await userEvent.type(name, 'Strumpshaw')
    await userEvent.click(canvas.getByRole('button', { name: 'Add reserve' }))
    await expect(args.onSave).toHaveBeenCalledWith({ name: 'Strumpshaw', county: 'Norfolk', operator: 'RSPB' })
  },
}

/** Pressing Enter goes to the next field, and saves at the last */
export const Empty: Story = {
  args: { initial: { name: '', county: '', operator: '' } },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.type(canvas.getByLabelText('Name'), 'Wren Wood{Enter}')
    await userEvent.keyboard('Kent{Enter}{Enter}')
    await expect(args.onSave).toHaveBeenCalledWith({ name: 'Wren Wood', county: 'Kent', operator: '' })
  },
}

export const Saving: Story = { args: { saving: true } }

export const Dark: Story = { globals: { theme: 'dark' } }
