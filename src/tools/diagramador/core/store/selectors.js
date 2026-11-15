// A02: lecturas derivadas del estado del editor.

export const selectDiagram = (state) => state.present
export const selectCanUndo = (state) => state.past.length > 0
export const selectCanRedo = (state) => state.future.length > 0
export const selectSelection = (state) => state.selection
export const selectHasSelection = (state) => state.selection.nodes.length > 0 || state.selection.edges.length > 0

/** Único elemento seleccionado (para el inspector): { kind: 'node'|'edge', item } o null. */
export function selectSingleSelected(state) {
  const { nodes, edges } = state.selection
  if (nodes.length === 1 && edges.length === 0) {
    const item = state.present.nodes.find((n) => n.id === nodes[0])
    return item ? { kind: 'node', item } : null
  }
  if (edges.length === 1 && nodes.length === 0) {
    const item = state.present.edges.find((e) => e.id === edges[0])
    return item ? { kind: 'edge', item } : null
  }
  return null
}