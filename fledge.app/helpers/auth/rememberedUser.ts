import { preferenceStorage } from '@/helpers/storage'
import { GetCurrentUserDto } from '@/interfaces/api/auth/GetCurrentUserDto'

const SIGNED_IN_USER_KEY = 'fledge_signed_in_user'

/** Who was last signed in, so the app opens straight away and still opens out on a reserve with no signal */
export const rememberedUser = {
  get: async (): Promise<GetCurrentUserDto | null> => {
    try {
      const saved = await preferenceStorage.getItem(SIGNED_IN_USER_KEY)
      return saved ? JSON.parse(saved) as GetCurrentUserDto : null
    } catch {
      return null
    }
  },
  set: (user: GetCurrentUserDto | null): Promise<void> => preferenceStorage.setItem(SIGNED_IN_USER_KEY, user === null ? '' : JSON.stringify(user)),
}
