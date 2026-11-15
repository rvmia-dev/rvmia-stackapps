// AT/A01: hook de avisos. Fuera de <ToastProvider> no falla: escribe en consola.
import { useContext } from 'react'
import { ToastContext } from './toastContext.js'

const RESPALDO = Object.freeze({
  success: (t) => console.log('[AVISO]', t),
  error: (t) => console.error('[AVISO]', t),
  warning: (t) => console.warn('[AVISO]', t),
  info: (t) => console.log('[AVISO]', t),
})

export function useToast() {
  return useContext(ToastContext) || RESPALDO
}
