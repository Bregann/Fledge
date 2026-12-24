import { createMicrophone, createSoundEngine } from '@/helpers/sounds'
import { createListener } from '@/helpers/sounds/listener'
import { SoundModelDto } from '@/interfaces/api/sounds/SoundModelDto'
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake'
import { useIsFocused } from 'expo-router'
import { useEffect, useState, useSyncExternalStore } from 'react'
import { AppState } from 'react-native'

const AWAKE_TAG = 'listening'

/** Listens while the page is on the screen. `usual` is the birds that are usually about */
export function useListening(model: SoundModelDto | undefined, usual: ReadonlySet<string>) {
  const [listener] = useState(() => createListener(createSoundEngine, createMicrophone))
  const state = useSyncExternalStore(listener.subscribe, listener.getState)
  const isOnThisPage = useIsFocused()
  const isListening = state.status === 'listening'

  useEffect(() => listener.setUsual(usual), [listener, usual])

  // Nobody expects a microphone to be on behind another page or another app. This has to come before opening it: a tab can start again
  // while it's behind another one
  useEffect(() => listener.setAway('onAnotherPage', !isOnThisPage), [listener, isOnThisPage])

  useEffect(() => {
    if (model !== undefined) {
      void listener.open(model)
    }

    return listener.close
  }, [listener, model])

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (appState) => listener.setAway('outOfFledge', appState !== 'active'))
    return () => subscription.remove()
  }, [listener])

  useEffect(() => {
    if (!isListening) {
      return
    }

    // The screen going off would stop it. A browser can say no, which only means tapping the screen now and then
    activateKeepAwakeAsync(AWAKE_TAG).catch(() => undefined)
    return () => void deactivateKeepAwake(AWAKE_TAG).catch(() => undefined)
  }, [isListening])

  return { ...state, download: listener.download, start: listener.start, pause: listener.pause }
}
