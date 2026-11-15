// A02: reducer raíz del editor = diagrama + historial (deshacer/rehacer) + selección.
//
// Historial:
//  - Acción normal que cambia el diagrama → guarda el estado anterior en `past`.
//  - Acción con meta.transient (arrastre, escritura) → no guarda paso, salvo que antes
//    se haya marcado CHECKPOINT: el primer cambio transitorio guarda ese punto una sola vez.
import { createDiagram, sanitizeDiagram } from '@diagramador/core/model/diagram.js'
import { ACTIONS } from './actions.js'
import { diagramReducer } from './diagramReducer.js'

export const HISTORY_LIMIT = 100

const EMPTY_SELECTION = Object.freeze({ nodes: [], edges: [] })

export function createEditorState(diagram = createDiagram()) {
  return { past: [], present: diagram, future: [], pending: null, selection: EMPTY_SELECTION }
}

const pushPast = (past, diagram) => [...past, diagram].slice(-HISTORY_LIMIT)

/** Quita de la selección los ids que ya no existen. */
function pruneSelection(selection, diagram) {
  const nodeIds = new Set(diagram.nodes.map((n) => n.id))
  const edgeIds = new Set(diagram.edges.map((e) => e.id))
  const nodes = selection.nodes.filter((id) => nodeIds.has(id))
  const edges = selection.edges.filter((id) => edgeIds.has(id))
  return nodes.length === selection.nodes.length && edges.length === selection.edges.length ? selection : { nodes, edges }
}

export function editorReducer(state, action) {
  try {
    switch (action?.type) {
      case ACTIONS.LOAD_DIAGRAM:
        return createEditorState(sanitizeDiagram(action.payload?.diagram))

      case ACTIONS.CHECKPOINT:
        return { ...state, pending: state.present }

      case ACTIONS.UNDO: {
        if (state.past.length === 0) return state
        const previous = state.past[state.past.length - 1]
        return {
          ...state,
          past: state.past.slice(0, -1),
          present: previous,
          future: [state.present, ...state.future],
          pending: null,
          selection: pruneSelection(state.selection, previous),
        }
      }

      case ACTIONS.REDO: {
        if (state.future.length === 0) return state
        const [next, ...future] = state.future
        return {
          ...state,
          past: pushPast(state.past, state.present),
          present: next,
          future,
          pending: null,
          selection: pruneSelection(state.selection, next),
        }
      }

      case ACTIONS.SET_SELECTION: {
        const nodes = Array.isArray(action.payload?.nodes) ? action.payload.nodes : []
        const edges = Array.isArray(action.payload?.edges) ? action.payload.edges : []
        return { ...state, selection: pruneSelection({ nodes, edges }, state.present) }
      }

      case ACTIONS.SELECT_ALL:
        return {
          ...state,
          selection: { nodes: state.present.nodes.map((n) => n.id), edges: state.present.edges.map((e) => e.id) },
        }

      case ACTIONS.CLEAR_SELECTION:
        return state.selection.nodes.length || state.selection.edges.length ? { ...state, selection: EMPTY_SELECTION } : state

      case ACTIONS.DELETE_SELECTION: {
        const next = diagramReducer(state.present, { type: ACTIONS.DELETE_SELECTION, payload: state.selection })
        if (next === state.present) return state
        return { ...state, past: pushPast(state.past, state.present), present: next, future: [], pending: null, selection: EMPTY_SELECTION }
      }

      default: {
        const next = diagramReducer(state.present, action)
        if (next === state.present) return state
        let selection = state.selection
        if (action.type === ACTIONS.REPLACE_DIAGRAM) {
          selection = EMPTY_SELECTION // IE/A01: la selección anterior no aplica al diagrama importado
        } else if (action.type === ACTIONS.ADD_NODE || action.type === ACTIONS.ADD_NODE_CONNECTED) {
          selection = { nodes: [action.payload.node.id], edges: [] }
        } else if (action.type === ACTIONS.ADD_EDGE) {
          selection = { nodes: [], edges: [action.payload.edge.id] }
        } else if (action.type === ACTIONS.ADD_ELEMENTS) {
          selection = { nodes: (action.payload?.nodes || []).map((node) => node.id), edges: (action.payload?.edges || []).map((edge) => edge.id) }
        }
        if (action.meta?.transient) {
          const past = state.pending ? pushPast(state.past, state.pending) : state.past
          const future = state.pending ? [] : state.future
          return { ...state, past, present: next, future, pending: null, selection }
        }
        return { ...state, past: pushPast(state.past, state.present), present: next, future: [], pending: null, selection }
      }
    }
  } catch (error) {
    console.error('[STORE] Error procesando la acción', action?.type, error)
    return state
  }
}
