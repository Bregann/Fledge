import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { useState } from 'react'
import { expect, fn } from 'storybook/test'
import CountInput from './CountInput'

const meta = {
  component: CountInput,
  args: { name: 'Greylag goose', count: 3, onChange: fn() },
  render: function Render(args) {
    const [count, setCount] = useState(args.count)

    return (
      <CountInput
        {...args}
        count={count}
        onChange={(typed) => {
          setCount(typed)
          args.onChange(typed)
        }}
      />
    )
  },
} satisfies Meta<typeof CountInput>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    const input = canvas.getByRole('textbox', { name: 'How many: Greylag goose' })
    await userEvent.clear(input)
    await userEvent.type(input, '3x00')
    await expect(input).toHaveValue('300')
    await userEvent.tab()
    await expect(args.onChange).toHaveBeenCalledExactlyOnceWith(300)
  },
}

/** Left empty, it goes back to what it was */
export const Cleared: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.clear(canvas.getByRole('textbox'))
    await userEvent.tab()
    await expect(canvas.getByRole('textbox')).toHaveValue('3')
    await expect(args.onChange).not.toHaveBeenCalled()
  },
}

export const Dark: Story = { globals: { theme: 'dark' } }
