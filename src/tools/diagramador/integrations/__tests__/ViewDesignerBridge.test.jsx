// VD/A03 → VD/A04: el puente aplica solo textos permitidos y publica el diagrama por el canal en memoria.
import { act, render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import '@diagramador/shapes/index.js'
import { createDiagram, createNode } from '@diagramador/core/model/diagram.js'
import EditorProvider from '@diagramador/core/store/EditorProvider.jsx'
import { useEditorState } from '@diagramador/core/store/useEditor.js'
import { createDesignerLink } from '../designerLink.js'
import ViewDesignerBridge from '../ViewDesignerBridge.jsx'

let snapshot = null
function Spy() {
  snapshot = useEditorState().present
  return null
}

function mount(diagram, link) {
  return render(
    <EditorProvider initialDiagram={diagram}>
      <ViewDesignerBridge link={link} />
      <Spy />
    </EditorProvider>,
  )
}

describe('ViewDesignerBridge', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('aplica el nombre editado en el diseñador', () => {
    const link = createDesignerLink()
    const node = createNode('n8n.screen', { x: 0, y: 0 }, { label: 'Bandeja' })
    mount(createDiagram({ nodes: [node] }), link)
    act(() => { link.sendPatch({ target: 'node', id: node.id, data: { label: 'Bandeja de visitas' } }) })
    expect(snapshot.nodes[0].data.label).toBe('Bandeja de visitas')
  })

  it('ignora campos no permitidos', () => {
    const link = createDesignerLink()
    const node = createNode('n8n.action', { x: 0, y: 0 }, { label: 'Guardar' })
    mount(createDiagram({ nodes: [node] }), link)
    act(() => { link.sendPatch({ target: 'node', id: node.id, data: { icon: 'bot' } }) })
    expect(snapshot.nodes[0].data.label).toBe('Guardar')
    expect(snapshot.nodes[0].data.icon).not.toBe('bot')
  })

  it('publica el diagrama al diseñador al montar y cuando se lo piden', () => {
    const link = createDesignerLink()
    const received = vi.fn()
    link.onDiagram(received)
    const node = createNode('n8n.screen', { x: 0, y: 0 }, { label: 'Inicio' })
    mount(createDiagram({ nodes: [node] }), link)
    act(() => { vi.advanceTimersByTime(200) })
    expect(received).toHaveBeenCalledTimes(1)
    expect(received.mock.calls[0][0].nodes[0].id).toBe(node.id)
    act(() => { link.requestDiagram() })
    expect(received).toHaveBeenCalledTimes(2)
  })

  it('sin canal no hace nada', () => {
    const node = createNode('n8n.screen', { x: 0, y: 0 })
    expect(() => mount(createDiagram({ nodes: [node] }), null)).not.toThrow()
  })
})
