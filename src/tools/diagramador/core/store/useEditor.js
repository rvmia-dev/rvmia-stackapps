// A02: hooks de acceso al store del editor.
import { useContext } from 'react'
import { EditorDispatchContext, EditorStateContext } from './editorContexts.js'

export function useEditorState() {
  const ctx = useContext(EditorStateContext)
  if (!ctx) throw new Error('useEditorState debe usarse dentro de <EditorProvider>')
  return ctx
}

export function useEditorDispatch() {
  const ctx = useContext(EditorDispatchContext)
  if (!ctx) throw new Error('useEditorDispatch debe usarse dentro de <EditorProvider>')
  return ctx
}