// A02: contextos del editor. Estado y dispatch separados: los componentes que solo
// despachan no se re-renderizan cuando cambia el estado.
import { createContext } from 'react'

export const EditorStateContext = createContext(null)
export const EditorDispatchContext = createContext(null)