// AT/A01: ruta actual a partir de location.hash, y navegación.
import { useCallback, useSyncExternalStore } from 'react'
import { buildHash, parseHash } from './routes.js'

const subscribe = (onChange) => {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}
const getHash = () => window.location.hash

export function navigate(path, query, { replace = false } = {}) {
  try {
    const hash = buildHash(path, query)
    if (replace) {
      window.history.replaceState(null, '', hash)
      window.dispatchEvent(new HashChangeEvent('hashchange'))
    } else {
      window.location.hash = hash
    }
  } catch (error) {
    console.error('[APP › RUTAS] No se pudo navegar a', path, error)
  }
}

export function useHashRoute() {
  const hash = useSyncExternalStore(subscribe, getHash, () => '')
  const { path, query } = parseHash(hash)
  const setQuery = useCallback((next) => navigate(path, next, { replace: true }), [path])
  return { path, query, setQuery }
}
