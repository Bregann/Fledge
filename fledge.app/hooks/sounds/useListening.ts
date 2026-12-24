import { createMicrophone, createSoundEngine } from '@/helpers/sounds'
import { createListener } from '@/helpers/sounds/listener'
import { SoundModelDto } from '@/interfaces/api/sounds/SoundModelDto'
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake'
import { useFocusEffect } from 'expo-router'
import { useCallback, useEffect, useState, useSyncExternalStore } from 'react'
import { AppState } from 'react-native'

const AWAKE_TAG = 'listening'

/** Listens while the page is on the screen. `usual` is the birds that are usually about */
export function useListening(model: SoundModelDto | undefined, usual: ReadonlySet<string>) {
  const [listener] = useState(() => createListener(createSoundEngine, createMicrophone))
  const state = useSyncExternalStore(listener.subscribe, listener.getState)
  const isListening = state.status === 'listening'

  useEffect(() => listener.setUsual(usual), [listener, usual])

  useEffect(() => {
    if (model !== undefined) {
      void listener.open(model)
    }

    return listener.close
  }, [listener, model])

  // Nobody expects a microphone to be on behind another page or another app
  useFocusEffect(useCallback(() => {
    listener.setAway('onAnotherPage', false)
    return () => listener.setAway('onAnotherPage', true)
  }, [listener]))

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
