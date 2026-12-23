import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect, fn } from 'storybook/test'
import SignInForm from './SignInForm'

const meta = {
  component: SignInForm,
  args: { mode: 'signIn', error: null, submitting: false, onModeChange: fn(), onSubmit: fn() },
} satisfies Meta<typeof SignInForm>

export default meta
type Story = StoryObj<typeof meta>

/** The button stays off until both fields are filled */
export const SignIn: Story = {
  play: async ({ args, canvas, userEvent }) => {
    const signIn = canvas.getByRole('button', { name: 'Sign in' })
    await expect(signIn).toHaveAttribute('aria-disabled', 'true')
    await expect(canvas.queryByLabelText('Email')).toBeNull()

    await userEvent.type(canvas.getByLabelText('Username'), 'wren')
    await expect(signIn).toHaveAttribute('aria-disabled', 'true')

    await userEvent.type(canvas.getByLabelText('Password'), 'kingfisher')
    await userEvent.click(signIn)
    await expect(args.onSubmit).toHaveBeenCalledWith({ username: 'wren', email: '', password: 'kingfisher' })

    await userEvent.click(canvas.getByRole('radio', { name: 'Create account' }))
    await expect(args.onModeChange).toHaveBeenCalledWith('create')
  },
}

export const CreateAccount: Story = {
  args: { mode: 'create' },
  play: async ({ args, canvas, userEvent }) => {
    const create = canvas.getByRole('button', { name: 'Create account' })
    const password = canvas.getByLabelText(/^Password/)
    await userEvent.type(canvas.getByLabelText('Username'), 'wren')
    await userEvent.type(canvas.getByLabelText('Email'), 'wren@example.com')
    await userEvent.type(password, 'short')
    await expect(create).toHaveAttribute('aria-disabled', 'true')

    await userEvent.type(password, 'er-toed lark')
    await userEvent.click(create)
    await expect(args.onSubmit).toHaveBeenCalledWith({ username: 'wren', email: 'wren@example.com', password: 'shorter-toed lark' })
  },
}

export const WrongPassword: Story = { args: { error: 'Wrong username or password' } }

export const WrongPasswordDark: Story = { args: { error: 'Wrong username or password' }, globals: { theme: 'dark' } }

export const SigningIn: Story = { args: { submitting: true } }
