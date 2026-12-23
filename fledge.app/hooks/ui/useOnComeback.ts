import { onlineManager } from '@tanstack/react-query'
import { useEffect, useEffectEvent } from 'react'
import { AppState } from 'react-native'

/** Calls back when the signal or the app comes back, which is when something that failed is worth another try */
export function useOnComeback(onComeback: () => void): void {
  const comeBack = useEffectEvent(onComeback)

  useEffect(() => {
    // Only the web says when it's back online
    const stopWatching = onlineManager.subscribe((isOnline) => isOnline && comeBack())
    const subscription = AppState.addEventListener('change', (state) => state === 'active' && comeBack())

    return () => {
      stopWatching()
      subscription.remove()
    }
  }, [])
}
