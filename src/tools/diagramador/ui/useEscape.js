// AT/A01: cierra con Esc mientras `activo` (modales y cajones).
import { useEffect } from 'react'

export function useEscape(activo, onEscape) {
  useEffect(() => {
    if (!activo) return undefined
    const onKey = (event) => {
      if (event.key === 'Escape') {
        event.stopPropagation()
        onEscape?.()
      }
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [activo, onEscape])
}
