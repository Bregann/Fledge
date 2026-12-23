export type SignInMode = 'signIn' | 'create'

export interface SignInDetails {
  username: string
  email: string
  password: string
}

/** The API has the full rules (AuthService); this one is shown up front and stops a wasted round trip */
export const MINIMUM_PASSWORD_LENGTH = 8

/** Whether there's enough filled in to send */
export const canSubmitSignIn = (mode: SignInMode, details: SignInDetails): boolean => {
  if (details.username.trim() === '') {
    return false
  }

  return mode === 'signIn'
    ? details.password !== ''
    : details.email.trim() !== '' && details.password.length >= MINIMUM_PASSWORD_LENGTH
}
