// A05: hook de media query (responsive). Sin matchMedia (pruebas) asume escritorio.
import { useCallback, useSyncExternalStore } from 'react'

export function useMediaQuery(query, fallback = true) {
  const subscribe = useCallback(
    (onChange) => {
      if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return () => {}
      const mql = window.matchMedia(query)
      mql.addEventListener('change', onChange)
      return () => mql.removeEventListener('change', onChange)
    },
    [query],
  )
  const getSnapshot = () =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function' ? window.matchMedia(query).matches : fallback
  return useSyncExternalStore(subscribe, getSnapshot, () => fallback)
}