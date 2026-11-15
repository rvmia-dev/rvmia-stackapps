// A02: proveedor del estado del editor (useReducer + Context).
import { useReducer } from 'react'
import { EditorDispatchContext, EditorStateContext } from './editorContexts.js'
import { createEditorState, editorReducer } from './editorReducer.js'

export default function EditorProvider({ initialDiagram, children }) {
  const [state, dispatch] = useReducer(editorReducer, initialDiagram, (d) => createEditorState(d))
  return (
    <EditorDispatchContext.Provider value={dispatch}>
      <EditorStateContext.Provider value={state}>{children}</EditorStateContext.Provider>
    </EditorDispatchContext.Provider>
  )
}