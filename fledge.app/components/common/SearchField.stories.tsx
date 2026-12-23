import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { useState } from 'react'
import { expect, fn } from 'storybook/test'
import SearchField from './SearchField'

const meta = {
  component: SearchField,
  args: { value: '', onChange: fn(), placeholder: 'Add a bird by name', label: 'Add a bird by name' },
  render: function Render(args) {
    const [value, setValue] = useState(args.value)

    return (
      <SearchField
        {...args}
        value={value}
        onChange={(search) => {
          setValue(search)
          args.onChange(search)
        }}
      />
    )
  },
} satisfies Meta<typeof SearchField>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('textbox', { name: 'Add a bird by name' }), 'teal')
    await expect(args.onChange).toHaveBeenLastCalledWith('teal')
    await userEvent.click(canvas.getByRole('button', { name: 'Clear the search' }))
    await expect(canvas.getByRole('textbox')).toHaveValue('')
    await expect(canvas.queryByRole('button')).toBeNull()
  },
}

export const Dark: Story = { args: { value: 'teal' }, globals: { theme: 'dark' } }
