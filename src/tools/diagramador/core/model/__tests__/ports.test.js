import { describe, expect, it, vi } from 'vitest'
import { createDiagram, createEdge, createNode, sanitizeDiagram } from '@diagramador/core/model/diagram.js'
import { createConnectedNode, diagramBounds } from '@diagramador/core/model/operations.js'
import { findNearestPort, getPort, isValidConnection, normalizeConnection, portPosition } from '@diagramador/core/model/ports.js'

const setup = () => {
  const a = createNode('n8n.action', { x: 0, y: 0 })
  const b = createNode('n8n.action', { x: 200, y: 0 })
  const decision = createNode('n8n.decision', { x: 0, y: 200 })
  return { a, b, decision, diagram: createDiagram({ nodes: [a, b, decision] }) }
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

  it('rechaza bucles, puertos con sentido incorrecto y duplicados', () => {
    const { a, b, decision, diagram } = setup()
    expect(isValidConnection(diagram, { source: a.id, sourcePort: 'out', target: a.id, targetPort: 'in' })).toBe(false)
    expect(isValidConnection(diagram, { source: a.id, sourcePort: 'out', target: decision.id, targetPort: 'true' })).toBe(false)
    const conn = { source: decision.id, sourcePort: 'true', target: b.id, targetPort: 'in' }
    expect(isValidConnection(diagram, conn)).toBe(true)
    expect(isValidConnection({ ...diagram, edges: [createEdge(conn)] }, conn)).toBe(false)
  })

  it('encuentra el puerto más cercano dentro del radio', () => {
    const { b, diagram } = setup()
    const hit = findNearestPort(diagram, { x: 205, y: 30 }, 20)
    expect(hit).toMatchObject({ nodeId: b.id })
    expect(hit.port.id).toBe('in')
    expect(findNearestPort(diagram, { x: 1000, y: 1000 }, 20)).toBeNull()
  })

  it('el botón "+" crea una acción conectada a la derecha', () => {
    const { a, diagram } = setup()
    const result = createConnectedNode(diagram, a.id, 'out')
    expect(result.node.type).toBe('n8n.action')
    expect(result.node.position.x).toBeGreaterThan(a.position.x + 64)
    expect(result.edge).toMatchObject({ source: a.id, sourcePort: 'out', target: result.node.id, targetPort: 'in' })
  })

  it('reporta con console.error un puerto inválido', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(createConnectedNode(createDiagram(), 'x', 'out')).toBeNull()
    expect(spy).toHaveBeenCalled()
    spy.mockRestore()
  })

  it('diagramBounds incluye todos los nodos y las etiquetas', () => {
    const { diagram } = setup()
    expect(diagramBounds(diagram).height).toBeGreaterThan(200)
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
    expect(clean.edges.map((edge) => edge.id)).toEqual(['e1'])
  })
})
