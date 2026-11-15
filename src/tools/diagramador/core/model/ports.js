// A04: posiciones y reglas de conexión de puertos (funciones puras).
import { getShape } from '@diagramador/shapes/registry.js'
import { distance } from './geometry.js'

export function nodeSize(node) {
  const shape = getShape(node?.type)
  if (node?.type === 'forms.image') return { width: Math.max(80, Number(node.data?.width) || 240), height: Math.max(60, Number(node.data?.height) || 160) }
  return shape?.size || { width: 64, height: 64 }
}

export function nodeOrientation(node) {
  const value = Number(node?.data?.rotation)
  const normalized = Number.isFinite(value) ? ((Math.round(value / 90) * 90) % 360 + 360) % 360 : 0
  return { rotation: normalized, flipX: Boolean(node?.data?.flipX), flipY: Boolean(node?.data?.flipY) }
}

export function nodeRect(node) {
  const { width, height } = nodeSize(node)
  const { rotation } = nodeOrientation(node)
  const swapsAxes = rotation === 90 || rotation === 270
  const boundsWidth = swapsAxes ? height : width
  const boundsHeight = swapsAxes ? width : height
  return {
    x: Number(node?.position?.x) || 0,
    y: Number(node?.position?.y) || 0,
    width: boundsWidth,
    height: boundsHeight,
  }
}

export function getPorts(node) {
  const shape = getShape(node?.type)
  return Array.isArray(shape?.ports) ? shape.ports : []
}

export function getPort(node, portId) {
  return getPorts(node).find((p) => p.id === portId) || null
}

/** Posición absoluta (mundo) del puerto, con su lado. */
export function portPosition(node, port) {
  const { width, height } = nodeSize(node)
  const offset = Number.isFinite(port?.offset) ? port.offset : 0.5
  let x
  let y
  switch (port?.side) {
    case 'left':
      x = 0; y = height * offset; break
    case 'top':
      x = width * offset; y = 0; break
    case 'bottom':
      x = width * offset; y = height; break
    case 'right':
    default:
      x = width; y = height * offset
  }
  let vector = { left: { x: -1, y: 0 }, right: { x: 1, y: 0 }, top: { x: 0, y: -1 }, bottom: { x: 0, y: 1 } }[port?.side] || { x: 1, y: 0 }
  const orientation = nodeOrientation(node)
  if (orientation.flipX) { x = width - x; vector = { ...vector, x: -vector.x } }
  if (orientation.flipY) { y = height - y; vector = { ...vector, y: -vector.y } }
  const radians = orientation.rotation * Math.PI / 180
  const centerX = width / 2
  const centerY = height / 2
  const rotate = (point) => ({
    x: point.x * Math.cos(radians) - point.y * Math.sin(radians),
    y: point.x * Math.sin(radians) + point.y * Math.cos(radians),
  })
  const point = rotate({ x: x - centerX, y: y - centerY })
  const sideVector = rotate(vector)
  const side = Math.abs(sideVector.x) > Math.abs(sideVector.y)
    ? (sideVector.x < 0 ? 'left' : 'right')
    : (sideVector.y < 0 ? 'top' : 'bottom')
  const bounds = nodeRect(node)
  return { x: bounds.x + bounds.width / 2 + point.x, y: bounds.y + bounds.height / 2 + point.y, side }
}

/**
 * Normaliza un intento de conexión: siempre queda salida (out) → entrada (in).
 * @returns {{ source, sourcePort, target, targetPort } | null}
 */
export function normalizeConnection(a, b) {
  if (!a || !b) return null
  if (a.port?.kind === 'out' && b.port?.kind === 'in') {
    return { source: a.nodeId, sourcePort: a.port.id, target: b.nodeId, targetPort: b.port.id, role: a.port.role }
  }
  if (a.port?.kind === 'in' && b.port?.kind === 'out') {
    return { source: b.nodeId, sourcePort: b.port.id, target: a.nodeId, targetPort: a.port.id, role: b.port.role }
  }
  return null
}

/** Valida el sentido entrada/salida; un puerto puede recibir múltiples conexiones. */
export function isValidConnection(diagram, conn) {
  if (!conn || conn.source === conn.target) return false
  const nodes = Array.isArray(diagram?.nodes) ? diagram.nodes : []
  const source = nodes.find((n) => n.id === conn.source)
  const target = nodes.find((n) => n.id === conn.target)
  const sp = getPort(source, conn.sourcePort)
  const tp = getPort(target, conn.targetPort)
  // T/COMPONENTES/01: Original: el rol del puerto debía coincidir y se bloqueaban
  // conexiones repetidas; ahora cualquier salida conecta con cualquier entrada,
  // incluso si ya hay una o más conexiones en ese mismo puerto. Se conserva la
  // validación de existencia de puertos y la protección contra autorreferencias.
  return Boolean(sp && tp && sp.kind === 'out' && tp.kind === 'in')
}

/** Puerto más cercano a un punto del mundo que cumpla `predicate`. */
export function findNearestPort(diagram, point, maxDistance, predicate = () => true) {
  let best = null
  for (const node of Array.isArray(diagram?.nodes) ? diagram.nodes : []) {
    for (const port of getPorts(node)) {
      const pos = portPosition(node, port)
      const d = distance(pos, point)
      if (d <= maxDistance && (!best || d < best.distance) && predicate(node, port)) {
        best = { nodeId: node.id, port, distance: d, position: pos }
      }
    }
  }
  return best
}
