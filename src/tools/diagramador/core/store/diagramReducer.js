// A02: reducer puro del diagrama (nodos y conexiones). No conoce historial ni selección.
import { ACTIONS } from './actions.js'

const touch = (diagram) => ({ ...diagram, updatedAt: new Date().toISOString() })
const REST_API_TYPE = 'software.architecture.rest-api'
const FORM_TYPES = new Set(['forms.form', 'forms.submit'])

function syncConnectedFormRoutes(diagram) {
  let changed = false
  const nodesById = new Map(diagram.nodes.map((node) => [node.id, node]))
  const nodes = diagram.nodes.map((node) => {
    if (!FORM_TYPES.has(node.type)) return node
    const apiIds = new Set()
    diagram.edges.forEach((edge) => {
      if (edge.source === node.id && nodesById.get(edge.target)?.type === REST_API_TYPE) apiIds.add(edge.target)
      if (edge.target === node.id && nodesById.get(edge.source)?.type === REST_API_TYPE) apiIds.add(edge.source)
    })
    const apis = [...apiIds].map((id) => nodesById.get(id)).filter((api) => String(api?.data?.routePath || '').trim())
    const uniqueRoutes = new Set(apis.map((api) => `${api.data.httpMethod || ''}\u0000${String(api.data.routePath).trim()}`))
    let nextData = node.data
    if (apiIds.size === 1 && apis.length === 1 && uniqueRoutes.size === 1) {
      const api = apis[0]
      const endpoint = String(api.data.routePath).trim()
      if (node.data?.endpoint !== endpoint || node.data?.method !== (api.data.httpMethod || '') || node.data?.endpointSource !== 'connection') {
        nextData = { ...node.data, endpoint, method: api.data.httpMethod || '', endpointSource: 'connection' }
      }
    } else if (node.data?.endpointSource === 'connection') {
      nextData = { ...node.data, endpoint: '', method: '', endpointSource: '' }
    }
    if (nextData === node.data) return node
    changed = true
    return { ...node, data: nextData }
  })
  return changed ? { ...diagram, nodes } : diagram
}

export function diagramReducer(diagram, action) {
  const payload = action?.payload || {}
  switch (action?.type) {
    case ACTIONS.RENAME_DIAGRAM: {
      const name = String(payload.name || '').trim()
      return name && name !== diagram.name ? touch({ ...diagram, name }) : diagram
    }
    // IE/A01: importar. El diagrama llega ya validado (sanitizeDiagram).
    case ACTIONS.REPLACE_DIAGRAM:
      return payload.diagram && Array.isArray(payload.diagram.nodes) ? payload.diagram : diagram
    case ACTIONS.ADD_NODE:
      return payload.node ? touch({ ...diagram, nodes: [...diagram.nodes, payload.node] }) : diagram
    case ACTIONS.ADD_NODE_CONNECTED:
      if (!payload.node || !payload.edge) return diagram
      return touch({ ...diagram, nodes: [...diagram.nodes, payload.node], edges: [...diagram.edges, payload.edge] })
    case ACTIONS.ADD_ELEMENTS: {
      const nodes = Array.isArray(payload.nodes) ? payload.nodes : []
      const edges = Array.isArray(payload.edges) ? payload.edges : []
      if (!nodes.length && !edges.length) return diagram
      return touch(syncConnectedFormRoutes({ ...diagram, nodes: [...diagram.nodes, ...nodes], edges: [...diagram.edges, ...edges] }))
    }
    case ACTIONS.GROUP_NODES: {
      const ids = new Set(Array.isArray(payload.ids) ? payload.ids : [])
      if (ids.size < 2 || !payload.groupId) return diagram
      let changed = false
      const nodes = diagram.nodes.map((node) => {
        if (!ids.has(node.id)) return node
        changed = true
        return { ...node, data: { ...node.data, groupId: payload.groupId } }
      })
      return changed ? touch({ ...diagram, nodes }) : diagram
    }
    case ACTIONS.UNGROUP_NODES: {
      const ids = new Set(Array.isArray(payload.ids) ? payload.ids : [])
      let changed = false
      const nodes = diagram.nodes.map((node) => {
        if (!ids.has(node.id) || !node.data?.groupId) return node
        const data = { ...node.data }
        delete data.groupId
        changed = true
        return { ...node, data }
      })
      return changed ? touch({ ...diagram, nodes }) : diagram
    }
    case ACTIONS.MOVE_NODES: {
      const positions = payload.positions || {}
      let changed = false
      const nodes = diagram.nodes.map((n) => {
        const p = positions[n.id]
        if (!p || (p.x === n.position.x && p.y === n.position.y)) return n
        changed = true
        return { ...n, position: { x: Number(p.x) || 0, y: Number(p.y) || 0 } }
      })
      return changed ? touch({ ...diagram, nodes }) : diagram
    }
    case ACTIONS.UPDATE_NODE_DATA: {
      let changed = false
      const nodes = diagram.nodes.map((n) => {
        if (n.id !== payload.id) return n
        changed = true
        return { ...n, data: { ...n.data, ...(payload.data || {}) } }
      })
      return changed ? touch(syncConnectedFormRoutes({ ...diagram, nodes })) : diagram
    }
    case ACTIONS.ADD_EDGE:
      return payload.edge ? touch(syncConnectedFormRoutes({ ...diagram, edges: [...diagram.edges, payload.edge] })) : diagram
    case ACTIONS.ADD_DRAWING:
      return payload.drawing ? touch({ ...diagram, drawings: [...(diagram.drawings || []), payload.drawing] }) : diagram
    case ACTIONS.DELETE_DRAWING: {
      const drawings = (diagram.drawings || []).filter((drawing) => drawing.id !== payload.id)
      return drawings.length === (diagram.drawings || []).length ? diagram : touch({ ...diagram, drawings })
    }
    case ACTIONS.UPDATE_EDGE_DATA: {
      let changed = false
      const edges = diagram.edges.map((e) => {
        if (e.id !== payload.id) return e
        changed = true
        return { ...e, data: { ...e.data, ...(payload.data || {}) } }
      })
      return changed ? touch({ ...diagram, edges }) : diagram
    }
    case ACTIONS.RECONNECT_EDGE: {
      const connection = payload.connection || {}
      if (![connection.source, connection.sourcePort, connection.target, connection.targetPort].every((value) => typeof value === 'string' && value.length > 0)) return diagram
      let changed = false
      const edges = diagram.edges.map((edge) => {
        if (edge.id !== payload.id) return edge
        changed = true
        return { ...edge, source: connection.source, sourcePort: connection.sourcePort, target: connection.target, targetPort: connection.targetPort }
      })
      return changed ? touch(syncConnectedFormRoutes({ ...diagram, edges })) : diagram
    }
    case ACTIONS.DELETE_SELECTION: {
      const nodeIds = new Set(payload.nodes || [])
      const edgeIds = new Set(payload.edges || [])
      if (nodeIds.size === 0 && edgeIds.size === 0) return diagram
      return touch(syncConnectedFormRoutes({
        ...diagram,
        nodes: diagram.nodes.filter((n) => !nodeIds.has(n.id)),
        edges: diagram.edges.filter((e) => !edgeIds.has(e.id) && !nodeIds.has(e.source) && !nodeIds.has(e.target)),
      }))
    }
    default:
      return diagram
  }
}
