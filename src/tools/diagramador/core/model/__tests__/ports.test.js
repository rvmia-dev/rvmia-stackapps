import { describe, expect, it, vi } from 'vitest'
import { createDiagram, createEdge, createNode, sanitizeDiagram } from '@diagramador/core/model/diagram.js'
import { createConnectedNode, diagramBounds } from '@diagramador/core/model/operations.js'
import { findNearestPort, getPort, isValidConnection, normalizeConnection, portPosition } from '@diagramador/core/model/ports.js'

const setup = () => {
  const a = createNode('n8n.action', { x: 0, y: 0 })
  const b = createNode('n8n.action', { x: 200, y: 0 })
  const agent = createNode('n8n.agent', { x: 0, y: 200 })
  const tool = createNode('n8n.tool', { x: 0, y: 400 })
  return { a, b, agent, tool, diagram: createDiagram({ nodes: [a, b, agent, tool] }) }
}

describe('puertos y conexiones', () => {
  it('calcula la posición absoluta de los puertos', () => {
    const { a } = setup()
    expect(portPosition(a, getPort(a, 'out'))).toEqual({ x: 64, y: 32, side: 'right' })
    expect(portPosition(a, getPort(a, 'in'))).toEqual({ x: 0, y: 32, side: 'left' })
  })

  it('normaliza la conexión aunque se arrastre desde la entrada', () => {
    const { a, b } = setup()
    const conn = normalizeConnection({ nodeId: b.id, port: getPort(b, 'in') }, { nodeId: a.id, port: getPort(a, 'out') })
    expect(conn).toMatchObject({ source: a.id, sourcePort: 'out', target: b.id, targetPort: 'in' })
  })

  it('rechaza bucles, roles distintos y duplicados', () => {
    const { a, b, agent, tool, diagram } = setup()
    expect(isValidConnection(diagram, { source: a.id, sourcePort: 'out', target: a.id, targetPort: 'in' })).toBe(false)
    expect(isValidConnection(diagram, { source: a.id, sourcePort: 'out', target: tool.id, targetPort: 'aux' })).toBe(false)
    expect(isValidConnection(diagram, { source: agent.id, sourcePort: 'tools', target: tool.id, targetPort: 'aux' })).toBe(true)
    const conn = { source: a.id, sourcePort: 'out', target: b.id, targetPort: 'in' }
    expect(isValidConnection(diagram, conn)).toBe(true)
    const withEdge = { ...diagram, edges: [createEdge(conn)] }
    expect(isValidConnection(withEdge, conn)).toBe(false)
  })

  it('encuentra el puerto más cercano dentro del radio', () => {
    const { b, diagram } = setup()
    const hit = findNearestPort(diagram, { x: 205, y: 30 }, 20)
    expect(hit).toMatchObject({ nodeId: b.id })
    expect(hit.port.id).toBe('in')
    expect(findNearestPort(diagram, { x: 1000, y: 1000 }, 20)).toBeNull()
  })

  it('el botón "+" crea un nodo conectado (acción a la derecha, sub-nodo debajo)', () => {
    const { a, agent, diagram } = setup()
    const right = createConnectedNode(diagram, a.id, 'out')
    expect(right.node.type).toBe('n8n.action')
    expect(right.node.position.x).toBeGreaterThan(a.position.x + 64)
    expect(right.edge).toMatchObject({ source: a.id, sourcePort: 'out', target: right.node.id, targetPort: 'in' })
    const below = createConnectedNode(diagram, agent.id, 'model')
    expect(below.node.type).toBe('n8n.tool')
    expect(below.edge.data.dashed).toBe(true)
  })

  it('reporta con console.error un puerto inválido', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(createConnectedNode(createDiagram(), 'x', 'out')).toBeNull()
    expect(spy).toHaveBeenCalled()
    spy.mockRestore()
  })

  it('diagramBounds incluye el espacio de etiquetas', () => {
    const { diagram } = setup()
    const b = diagramBounds(diagram)
    expect(b.height).toBeGreaterThan(400 + 52)
    expect(diagramBounds(createDiagram())).toBeNull()
  })

  it('sanitizeDiagram descarta nodos desconocidos y conexiones huérfanas', () => {
    const { a, b } = setup()
    const clean = sanitizeDiagram({
      name: 'X',
      nodes: [a, b, { id: 'z', type: 'no.existe', position: {} }],
      edges: [
        { id: 'e1', source: a.id, sourcePort: 'out', target: b.id, targetPort: 'in' },
        { id: 'e2', source: a.id, sourcePort: 'out', target: 'z', targetPort: 'in' },
      ],
    })
    expect(clean.nodes).toHaveLength(2)
    expect(clean.edges.map((e) => e.id)).toEqual(['e1'])
  })
})