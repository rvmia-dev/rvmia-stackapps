// A04/A05: operaciones de dominio compuestas (funciones puras).
import { GRID, NODE_SIZE } from '@diagramador/config/constants.js'
import { getShape } from '@diagramador/shapes/registry.js'
import { createEdge, createNode } from './diagram.js'
import { boundsOf, snap } from './geometry.js'
import { getPort, nodeRect, portPosition } from './ports.js'

/** Espacio extra bajo los nodos para las etiquetas (nombre + subtítulo). */
const LABEL_SPACE = 40
/** Espacio a la izquierda del disparador (rayo). */
const TRIGGER_SPACE = 26

/** Caja que envuelve todo el diagrama, incluidas etiquetas. null si está vacío. */
export function diagramBounds(diagram) {
  const nodes = Array.isArray(diagram?.nodes) ? diagram.nodes : []
  const drawings = Array.isArray(diagram?.drawings) ? diagram.drawings : []
  return boundsOf(
    [
    ...nodes.map((n) => {
      const r = nodeRect(n)
      const variant = getShape(n.type)?.variant
      const left = variant === 'pill' ? TRIGGER_SPACE : 0
      const below = variant === 'wide' ? 0 : LABEL_SPACE
      return { x: r.x - left, y: r.y, width: r.width + left, height: r.height + below }
    }),
    ...drawings.flatMap((drawing) => {
      const points = Array.isArray(drawing?.points) ? drawing.points : []
      if (!points.length) return []
      const xs = points.map((point) => Number(point.x) || 0)
      const ys = points.map((point) => Number(point.y) || 0)
      const pad = Math.max(2, Number(drawing.width) || 3)
      const minX = Math.min(...xs) - pad
      const minY = Math.min(...ys) - pad
      return [{ x: minX, y: minY, width: Math.max(1, Math.max(...xs) - minX + pad), height: Math.max(1, Math.max(...ys) - minY + pad) }]
    }),
    ],
  )
}

/**
 * Crea un nodo nuevo ya conectado a un puerto de salida libre (botón "+").
 * Rol 'main' → acción a la derecha; rol 'aux' → sub-nodo debajo.
 * @returns {{ node, edge } | null}
 */
export function createConnectedNode(diagram, nodeId, portId) {
  const source = (Array.isArray(diagram?.nodes) ? diagram.nodes : []).find((n) => n.id === nodeId)
  const port = getPort(source, portId)
  if (!source || !port || port.kind !== 'out') {
    console.error('[MODEL] createConnectedNode: puerto de salida inválido', nodeId, portId)
    return null
  }
  const origin = portPosition(source, port)
  const isAux = (port.role || 'main') !== 'main'
  const type = isAux ? 'n8n.tool' : 'n8n.action'
  const size = isAux ? NODE_SIZE.sub : NODE_SIZE.standard
  const position = isAux
    ? { x: snap(origin.x - size.width / 2, GRID.size / 2), y: snap(origin.y + NODE_SIZE.minSpacing - 20, GRID.size) }
    : { x: snap(origin.x + NODE_SIZE.minSpacing, GRID.size), y: snap(origin.y - size.height / 2, GRID.size) }
  const node = createNode(type, position)
  if (!node) return null
  const targetPort = isAux ? 'aux' : 'in'
  const edge = createEdge({ source: source.id, sourcePort: port.id, target: node.id, targetPort, role: port.role || 'main' })
  return { node, edge }
}
