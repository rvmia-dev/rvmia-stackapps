import { describe, expect, it } from 'vitest'
import { createDiagram, createEdge, createNode } from '@diagramador/core/model/diagram.js'
import { actions } from '@diagramador/core/store/actions.js'
import { createEditorState, editorReducer, HISTORY_LIMIT } from '@diagramador/core/store/editorReducer.js'
import { selectCanRedo, selectCanUndo, selectSingleSelected } from '@diagramador/core/store/selectors.js'

const run = (state, ...list) => list.reduce(editorReducer, state)

describe('editorReducer', () => {
  it('agrega un nodo, lo selecciona y permite deshacer/rehacer', () => {
    const node = createNode('n8n.action', { x: 0, y: 0 })
    let s = run(createEditorState(), actions.addNode(node))
    expect(s.present.nodes).toHaveLength(1)
    expect(selectSingleSelected(s)).toMatchObject({ kind: 'node', item: { id: node.id } })
    s = run(s, actions.undo())
    expect(s.present.nodes).toHaveLength(0)
    expect(s.selection.nodes).toEqual([])
    expect(selectCanRedo(s)).toBe(true)
    s = run(s, actions.redo())
    expect(s.present.nodes).toHaveLength(1)
  })

  it('un arrastre completo (checkpoint + movimientos transitorios) es un solo paso', () => {
    const node = createNode('n8n.action', { x: 0, y: 0 })
    let s = createEditorState(createDiagram({ nodes: [node] }))
    s = run(
      s,
      actions.checkpoint(),
      actions.moveNodes({ [node.id]: { x: 20, y: 0 } }),
      actions.moveNodes({ [node.id]: { x: 40, y: 0 } }),
      actions.moveNodes({ [node.id]: { x: 60, y: 20 } }),
    )
    expect(s.past).toHaveLength(1)
    s = run(s, actions.undo())
    expect(s.present.nodes[0].position).toEqual({ x: 0, y: 0 })
  })

  it('checkpoint sin cambios no crea pasos vacíos', () => {
    const s = run(createEditorState(), actions.checkpoint(), actions.checkpoint())
    expect(selectCanUndo(s)).toBe(false)
  })

  it('eliminar un nodo elimina también sus conexiones', () => {
    const a = createNode('n8n.action', { x: 0, y: 0 })
    const b = createNode('n8n.action', { x: 200, y: 0 })
    const e = createEdge({ source: a.id, sourcePort: 'out', target: b.id, targetPort: 'in' })
    let s = createEditorState(createDiagram({ nodes: [a, b], edges: [e] }))
    s = run(s, actions.setSelection([a.id]), actions.deleteSelection())
    expect(s.present.nodes.map((n) => n.id)).toEqual([b.id])
    expect(s.present.edges).toHaveLength(0)
  })

  it('limita el historial', () => {
    let s = createEditorState()
    for (let i = 0; i < HISTORY_LIMIT + 10; i += 1) s = run(s, actions.addNode(createNode('n8n.action', { x: i, y: 0 })))
    expect(s.past).toHaveLength(HISTORY_LIMIT)
  })

  it('ignora acciones desconocidas sin romper el estado', () => {
    const s = createEditorState()
    expect(editorReducer(s, { type: 'x/desconocida' })).toBe(s)
  })
})