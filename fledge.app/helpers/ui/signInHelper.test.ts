import { describe, expect, it } from 'vitest'
import { canSubmitSignIn } from './signInHelper'

const details = { username: 'wren', email: 'wren@example.com', password: 'kingfisher' }

describe('canSubmitSignIn', () => {
  it('needs a username and password to sign in, but not an email', () => {
    expect(canSubmitSignIn('signIn', { ...details, email: '' })).toBe(true)
    expect(canSubmitSignIn('signIn', { ...details, username: '  ' })).toBe(false)
    expect(canSubmitSignIn('signIn', { ...details, password: '' })).toBe(false)
  })

  it('lets a short password try to sign in, as only new ones have to be longer', () => {
    expect(canSubmitSignIn('signIn', { ...details, password: 'short' })).toBe(true)
    expect(canSubmitSignIn('create', { ...details, password: 'short' })).toBe(false)
  })

  it('needs all three to create an account', () => {
    expect(canSubmitSignIn('create', details)).toBe(true)
    expect(canSubmitSignIn('create', { ...details, email: '' })).toBe(false)
  })
})
