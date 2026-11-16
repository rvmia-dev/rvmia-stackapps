// A02: entidades del dominio (Diagram, Node, Edge) y sus fábricas. Funciones puras.
import { getShape } from '@diagramador/shapes/registry.js'
import { createId } from './id.js'

export const DIAGRAM_SCHEMA_VERSION = 1
const LINE_STYLES = new Set(['solid', 'dashed', 'dotted', 'dashdot'])
const ARROW_STYLES = new Set(['none', 'start', 'end', 'both'])
const EDGE_ROUTES = new Set(['bezier', 'straight', 'orthogonal', 'step'])

export function createDiagram(overrides = {}) {
  const now = new Date().toISOString()
  return {
    id: overrides.id || createId('diagram'),
    name: overrides.name || 'Diagrama sin título',
    version: DIAGRAM_SCHEMA_VERSION,
    createdAt: overrides.createdAt || now,
    updatedAt: overrides.updatedAt || now,
    nodes: Array.isArray(overrides.nodes) ? overrides.nodes : [],
    edges: Array.isArray(overrides.edges) ? overrides.edges : [],
    drawings: Array.isArray(overrides.drawings) ? overrides.drawings : [],
  }
}

/**
 * Crea un nodo con los datos por defecto de su figura.
 * @param {string} type      tipo registrado (ej. 'n8n.action')
 * @param {{x:number,y:number}} position
 * @param {object} data      sobrescribe los datos por defecto
 */
export function createNode(type, position = { x: 0, y: 0 }, data = {}) {
  const shape = getShape(type)
  if (!shape) {
    console.error('[MODEL] createNode: tipo de figura no registrado:', type)
    return null
  }
  return {
    id: createId('node'),
    type,
    position: { x: Number(position?.x) || 0, y: Number(position?.y) || 0 },
    data: { ...(shape.defaults || {}), ...(data || {}) },
  }
}

export function createEdge({ source, sourcePort, target, targetPort, role = 'main', label = '' }) {
  return {
    id: createId('edge'),
    source,
    sourcePort,
    target,
    targetPort,
    data: { label, dashed: role !== 'main', route: 'bezier' },
  }
}

/** Valida y limpia un diagrama que viene de afuera (importación, almacenamiento). */
export function sanitizeDiagram(raw) {
  if (!raw || typeof raw !== 'object') return createDiagram()
  const nodes = (Array.isArray(raw.nodes) ? raw.nodes : []).filter(
    (n) => n && typeof n.id === 'string' && getShape(n.type),
  ).map((n) => ({
    id: n.id,
    type: n.type,
    position: { x: Number(n.position?.x) || 0, y: Number(n.position?.y) || 0 },
    data: { ...(getShape(n.type).defaults || {}), ...(n.data && typeof n.data === 'object' ? n.data : {}) },
  }))
  const ids = new Set(nodes.map((n) => n.id))
  const edges = (Array.isArray(raw.edges) ? raw.edges : []).filter(
    (e) => e && typeof e.id === 'string' && ids.has(e.source) && ids.has(e.target),
  ).map((e) => ({
    id: e.id,
    source: e.source,
    sourcePort: String(e.sourcePort || ''),
    target: e.target,
    targetPort: String(e.targetPort || ''),
    data: {
      label: String(e.data?.label || ''),
      dashed: Boolean(e.data?.dashed),
      ...(LINE_STYLES.has(e.data?.lineStyle) ? { lineStyle: e.data.lineStyle } : {}),
      ...(ARROW_STYLES.has(e.data?.arrow) ? { arrow: e.data.arrow } : {}),
      ...(EDGE_ROUTES.has(e.data?.route) ? { route: e.data.route } : {}),
      ...(typeof e.data?.color === 'string' && /^#[0-9a-f]{6}$/i.test(e.data.color) ? { color: e.data.color } : {}),
      ...(Number.isFinite(Number(e.data?.strokeWidth)) && Number(e.data.strokeWidth) >= 1 && Number(e.data.strokeWidth) <= 5 ? { strokeWidth: Number(e.data.strokeWidth) } : {}),
      ...(Array.isArray(e.data?.curveOffsets) && e.data.curveOffsets.length === 2 && e.data.curveOffsets.every((point) => Number.isFinite(Number(point?.x)) && Number.isFinite(Number(point?.y)))
        ? { curveOffsets: e.data.curveOffsets.map((point) => ({ x: Math.max(-5000, Math.min(5000, Number(point.x))), y: Math.max(-5000, Math.min(5000, Number(point.y))) })) }
        : {}),
      ...(Array.isArray(e.data?.waypoints) && e.data.waypoints.length <= 24 && e.data.waypoints.every((point) => Number.isFinite(Number(point?.x)) && Number.isFinite(Number(point?.y)))
        ? { waypoints: e.data.waypoints.map((point) => ({ x: Math.max(-5000, Math.min(5000, Number(point.x))), y: Math.max(-5000, Math.min(5000, Number(point.y))) })) }
        : {}),
      ...(Array.isArray(e.data?.routeVertices) && e.data.routeVertices.length <= 48 && e.data.routeVertices.every((point) => Number.isFinite(Number(point?.x)) && Number.isFinite(Number(point?.y)))
        ? { routeVertices: e.data.routeVertices.map((point) => ({ x: Math.max(-5000, Math.min(5000, Number(point.x))), y: Math.max(-5000, Math.min(5000, Number(point.y))) })) }
        : {}),
    },
  }))
  const drawings = (Array.isArray(raw.drawings) ? raw.drawings : []).filter((drawing) =>
    drawing && typeof drawing.id === 'string' && Array.isArray(drawing.points) && drawing.points.length >= 2 && drawing.points.length <= 4000,
  ).map((drawing) => ({
    id: drawing.id,
    color: typeof drawing.color === 'string' && /^#[0-9a-f]{6}$/i.test(drawing.color) ? drawing.color : '#4a8cff',
    width: Number.isFinite(Number(drawing.width)) ? Math.max(1, Math.min(12, Number(drawing.width))) : 3,
    points: drawing.points.filter((point) => Number.isFinite(Number(point?.x)) && Number.isFinite(Number(point?.y))).map((point) => ({ x: Number(point.x), y: Number(point.y) })).slice(0, 4000),
  })).filter((drawing) => drawing.points.length >= 2)
  return createDiagram({ ...raw, nodes, edges, drawings })
}
