import { TurboModule, TurboModuleRegistry } from 'react-native'

interface SourceCodeSpec extends TurboModule {
  getConstants: () => { scriptURL: string | null }
}

const DEV_API_PORT = 5080

/**
 * A development build loads its JavaScript from Metro, which runs on the same PC as the API, so the API is on the
 * bundle's host. (expoConfig.hostUri isn't set in a development build, so it can't be used.)
 * Loaded through `adb reverse` the host is localhost, which then needs `adb reverse tcp:5080 tcp:5080` too.
 */
const devApiUrl = (): string => {
  const scriptUrl = TurboModuleRegistry.get<SourceCodeSpec>('SourceCode')?.getConstants().scriptURL ?? null
  const host = scriptUrl?.match(/^https?:\/\/([^/:]+)/)?.[1] ?? 'localhost'
  return `http://${host}:${DEV_API_PORT}`
}

/** A release build has the API's address baked in from EXPO_PUBLIC_API_BASE_URL */
export const apiBaseUrl: string = __DEV__ ? devApiUrl() : process.env.EXPO_PUBLIC_API_BASE_URL ?? ''
