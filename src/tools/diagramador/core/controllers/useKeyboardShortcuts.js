// A05: atajos de teclado del editor. Se ignoran mientras se escribe en un campo.
import { useEffect } from 'react'
import { actions } from '@diagramador/core/store/actions.js'

const isTyping = (el) => {
  const tag = el?.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || Boolean(el?.isContentEditable)
}

export const SHORTCUTS = Object.freeze([
  { keys: 'Supr / Retroceso', action: 'Eliminar selección' },
  { keys: 'Ctrl + Z', action: 'Deshacer' },
  { keys: 'Ctrl + Y · Ctrl + Shift + Z', action: 'Rehacer' },
  { keys: 'Ctrl + A', action: 'Seleccionar todo' },
  { keys: 'Ctrl + C / Ctrl + V', action: 'Copiar / pegar selección' },
  { keys: 'Ctrl + G / Ctrl + Shift + G', action: 'Agrupar / desagrupar' },
  { keys: 'Esc', action: 'Quitar selección' },
  { keys: 'Shift + arrastrar fondo', action: 'Selección por área' },
  { keys: 'Ctrl + rueda · pellizco', action: 'Zoom' },
  { keys: '1', action: 'Encuadrar diagrama' },
])

export function useKeyboardShortcuts({ dispatch, onFit, onCopy, onPaste, onGroup, onUngroup }) {
  useEffect(() => {
    const onKeyDown = (event) => {
      try {
        if (isTyping(event.target)) return
        const mod = event.ctrlKey || event.metaKey
        const key = event.key.toLowerCase()
        if (key === 'delete' || key === 'backspace') {
          event.preventDefault()
          dispatch(actions.deleteSelection())
        } else if (mod && key === 'z' && !event.shiftKey) {
          event.preventDefault()
          dispatch(actions.undo())
        } else if (mod && (key === 'y' || (key === 'z' && event.shiftKey))) {
          event.preventDefault()
          dispatch(actions.redo())
        } else if (mod && key === 'a') {
          event.preventDefault()
          dispatch(actions.selectAll())
        } else if (mod && key === 'c') {
          if (onCopy?.()) event.preventDefault()
        } else if (mod && key === 'v') {
          if (onPaste?.()) event.preventDefault()
        } else if (mod && key === 'g' && event.shiftKey) {
          if (onUngroup?.()) event.preventDefault()
        } else if (mod && key === 'g') {
          if (onGroup?.()) event.preventDefault()
        } else if (key === 'escape') {
          dispatch(actions.clearSelection())
        } else if (key === '1' && !mod) {
          onFit?.()
        }
      } catch (error) {
        console.error('[EDITOR › TECLADO] Falló el atajo:', event.key, error)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [dispatch, onCopy, onFit, onGroup, onPaste, onUngroup])
}
