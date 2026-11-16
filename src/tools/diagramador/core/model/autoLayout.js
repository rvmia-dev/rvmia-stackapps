import { getPort, nodeRect, portPosition } from './ports.js'

const START_X = 96
const START_Y = 92
const GAP_X = 180
const GAP_Y = 72
const AUX_GAP_Y = 112
const AUX_NODE_GAP = 34
const LOOP_LANE_GAP = 36
const CONTROL_OFFSET = 28

const centerY = (node, position = node.position) => position.y + nodeRect(node).height / 2
const edgeKey = (edge) => `${edge.source}:${edge.sourcePort}->${edge.target}:${edge.targetPort}`

/**
 * Ordena procesos en capas, reduce cruces con barridos barycéntricos y reserva
 * carriles separados para recursos auxiliares y conexiones de retorno.
 */
export function calculateAutoLayout(diagram) {
  const nodes = Array.isArray(diagram?.nodes) ? diagram.nodes : []
  const edges = Array.isArray(diagram?.edges) ? diagram.edges : []
  if (!nodes.length) return { positions: {}, edgeData: {} }

  const nodeById = new Map(nodes.map((node) => [node.id, node]))
  const nodeIndex = new Map(nodes.map((node, index) => [node.id, index]))
  const auxiliaryEdges = edges.filter((edge) => (
    getPort(nodeById.get(edge.source), edge.sourcePort)?.role === 'aux'
    || getPort(nodeById.get(edge.target), edge.targetPort)?.role === 'aux'
  ))
  const auxiliaryEdgeSet = new Set(auxiliaryEdges)
  const mainEdges = edges.filter((edge) => !auxiliaryEdgeSet.has(edge))
  const auxiliaryParents = new Map()
  for (const edge of auxiliaryEdges) {
    if (!auxiliaryParents.has(edge.target)) auxiliaryParents.set(edge.target, new Set())
    auxiliaryParents.get(edge.target).add(edge.source)
  }

  let flowNodes = nodes.filter((node) => !auxiliaryParents.has(node.id))
  if (!flowNodes.length) flowNodes = nodes
  const flowIds = new Set(flowNodes.map((node) => node.id))
  const flowEdges = mainEdges.filter((edge) => flowIds.has(edge.source) && flowIds.has(edge.target))
  const outgoing = new Map(flowNodes.map((node) => [node.id, []]))
  const incoming = new Map(flowNodes.map((node) => [node.id, []]))
  flowEdges.forEach((edge) => {
    outgoing.get(edge.source).push(edge.target)
    incoming.get(edge.target).push(edge.source)
  })

  // Orden Eades: coloca primero raíces, luego terminales y rompe ciclos con la
  // diferencia entre conexiones salientes y entrantes para obtener carriles de retorno.
  const remaining = new Set(flowNodes.map((node) => node.id))
  const left = []
  const right = []
  while (remaining.size) {
    const roots = [...remaining].filter((id) => !(incoming.get(id) || []).some((parent) => remaining.has(parent)))
      .sort((a, b) => nodeIndex.get(a) - nodeIndex.get(b))
    if (roots.length) {
      for (const id of roots) { remaining.delete(id); left.push(id) }
      continue
    }
    const sinks = [...remaining].filter((id) => !(outgoing.get(id) || []).some((target) => remaining.has(target)))
      .sort((a, b) => nodeIndex.get(a) - nodeIndex.get(b))
    if (sinks.length) {
      for (const id of sinks) { remaining.delete(id); right.push(id) }
      continue
    }
    const candidate = [...remaining].sort((a, b) => {
      const score = (id) => (outgoing.get(id) || []).filter((target) => remaining.has(target)).length
        - (incoming.get(id) || []).filter((parent) => remaining.has(parent)).length
      return score(b) - score(a) || nodeIndex.get(a) - nodeIndex.get(b)
    })[0]
    remaining.delete(candidate)
    left.push(candidate)
  }
  const cycleOrder = [...left, ...right.reverse()]
  const orderIndex = new Map(cycleOrder.map((id, index) => [id, index]))
  const forwardEdges = flowEdges.filter((edge) => orderIndex.get(edge.source) < orderIndex.get(edge.target))
  const feedbackEdges = flowEdges.filter((edge) => orderIndex.get(edge.source) >= orderIndex.get(edge.target))
  const forwardOut = new Map(flowNodes.map((node) => [node.id, []]))
  const forwardIn = new Map(flowNodes.map((node) => [node.id, []]))
  forwardEdges.forEach((edge) => {
    forwardOut.get(edge.source).push(edge.target)
    forwardIn.get(edge.target).push(edge.source)
  })

  // Longest path over the acyclic forward graph gives stable process columns.
  const rank = new Map(flowNodes.map((node) => [node.id, 0]))
  for (const id of cycleOrder) {
    for (const target of forwardOut.get(id) || []) rank.set(target, Math.max(rank.get(target), rank.get(id) + 1))
  }
  const layers = new Map()
  for (const node of flowNodes) {
    const layerIndex = rank.get(node.id) || 0
    if (!layers.has(layerIndex)) layers.set(layerIndex, [])
    layers.get(layerIndex).push(node.id)
  }
  const layerIndexes = [...layers.keys()].sort((a, b) => a - b)
  const rowOrder = new Map()
  const initialY = (id) => Number(nodeById.get(id)?.position?.y) || 0
  for (const ids of layers.values()) {
    ids.sort((a, b) => initialY(a) - initialY(b) || nodeIndex.get(a) - nodeIndex.get(b))
    ids.forEach((id, row) => rowOrder.set(id, row))
  }

  // Barycenter sweeps sort each layer against adjacent layers to reduce crossings.
  for (let pass = 0; pass < 12; pass += 1) {
    const sequence = pass % 2 === 0 ? layerIndexes : [...layerIndexes].reverse()
    for (const layerIndex of sequence) {
      const ids = layers.get(layerIndex)
      const neighbors = pass % 2 === 0 ? forwardIn : forwardOut
      ids.sort((a, b) => {
        const barycenter = (id) => {
          const related = (neighbors.get(id) || []).map((neighbor) => rowOrder.get(neighbor)).filter(Number.isFinite)
          return related.length ? related.reduce((sum, value) => sum + value, 0) / related.length : (rowOrder.get(id) ?? 0)
        }
        return barycenter(a) - barycenter(b) || initialY(a) - initialY(b) || nodeIndex.get(a) - nodeIndex.get(b)
      })
      ids.forEach((id, row) => rowOrder.set(id, row))
    }
  }

  const layerWidths = layerIndexes.map((layer) => Math.max(...layers.get(layer).map((id) => nodeRect(nodeById.get(id)).width)))
  const layerHeights = layerIndexes.map((layer) => layers.get(layer).reduce((sum, id) => sum + nodeRect(nodeById.get(id)).height, 0) + Math.max(0, layers.get(layer).length - 1) * GAP_Y)
  const maxLayerHeight = Math.max(...layerHeights)
  const positions = {}
  let x = START_X
  layerIndexes.forEach((layerIndex, layerPosition) => {
    const ids = layers.get(layerIndex)
    let y = START_Y + (maxLayerHeight - layerHeights[layerPosition]) / 2
    ids.forEach((id) => {
      positions[id] = { x: x + (layerWidths[layerPosition] - nodeRect(nodeById.get(id)).width) / 2, y }
      y += nodeRect(nodeById.get(id)).height + GAP_Y
    })
    x += layerWidths[layerPosition] + GAP_X
  })

  const flowBottom = Math.max(...flowNodes.map((node) => positions[node.id].y + nodeRect(node).height))
  const groupedAuxiliary = new Map()
  for (const [targetId, parents] of auxiliaryParents) {
    const parentIds = [...parents].filter((id) => positions[id]).sort((a, b) => orderIndex.get(a) - orderIndex.get(b))
    if (!parentIds.length) continue
    const key = parentIds.join('|')
    if (!groupedAuxiliary.has(key)) groupedAuxiliary.set(key, { parentIds, targetIds: [] })
    groupedAuxiliary.get(key).targetIds.push(targetId)
  }

  // Recursos auxiliares ocupan bandas inferiores independientes para no tapar el flujo.
  const auxiliaryGroups = [...groupedAuxiliary.values()].sort((a, b) => {
    const yA = a.parentIds.reduce((sum, id) => sum + centerY(nodeById.get(id), positions[id]), 0) / a.parentIds.length
    const yB = b.parentIds.reduce((sum, id) => sum + centerY(nodeById.get(id), positions[id]), 0) / b.parentIds.length
    return yA - yB
  })
  let auxiliaryY = flowBottom + AUX_GAP_Y
  for (const group of auxiliaryGroups) {
    group.targetIds.sort((a, b) => nodeIndex.get(a) - nodeIndex.get(b))
    const groupWidth = group.targetIds.reduce((sum, id) => sum + nodeRect(nodeById.get(id)).width, 0) + Math.max(0, group.targetIds.length - 1) * AUX_NODE_GAP
    const anchorX = group.parentIds.reduce((sum, id) => sum + positions[id].x + nodeRect(nodeById.get(id)).width / 2, 0) / group.parentIds.length
    let childX = anchorX - groupWidth / 2
    let groupHeight = 0
    for (const id of group.targetIds) {
      const rect = nodeRect(nodeById.get(id))
      positions[id] = { x: childX, y: auxiliaryY }
      childX += rect.width + AUX_NODE_GAP
      groupHeight = Math.max(groupHeight, rect.height)
    }
    auxiliaryY += groupHeight + GAP_Y
  }
  for (const node of nodes) if (!positions[node.id]) positions[node.id] = { x, y: auxiliaryY }

  const edgeData = {}
  let feedbackIndex = 0
  const cleanedRoute = { waypoints: [], curveOffsets: [], routeVertices: [] }
  for (const edge of edges) {
    if (auxiliaryEdgeSet.has(edge)) {
      edgeData[edge.id] = { ...cleanedRoute, route: 'bezier' }
      continue
    }
    if (!feedbackEdges.includes(edge)) {
      edgeData[edge.id] = { ...cleanedRoute, route: 'orthogonal' }
      continue
    }

    const sourceNode = { ...nodeById.get(edge.source), position: positions[edge.source] }
    const targetNode = { ...nodeById.get(edge.target), position: positions[edge.target] }
    const sourcePort = getPort(sourceNode, edge.sourcePort)
    const targetPort = getPort(targetNode, edge.targetPort)
    if (!sourcePort || !targetPort) {
      edgeData[edge.id] = { ...cleanedRoute, route: 'bezier' }
      continue
    }
    const from = portPosition(sourceNode, sourcePort)
    const to = portPosition(targetNode, targetPort)
    const vector = { left: [-1, 0], right: [1, 0], top: [0, -1], bottom: [0, 1] }
    const [sx, sy] = vector[from.side] || vector.right
    const [tx, ty] = vector[to.side] || vector.left
    const sourceStage = { x: from.x + sx * CONTROL_OFFSET, y: from.y + sy * CONTROL_OFFSET }
    const targetStage = { x: to.x + tx * CONTROL_OFFSET, y: to.y + ty * CONTROL_OFFSET }
    const laneY = auxiliaryY + LOOP_LANE_GAP * (feedbackIndex + 1)
    feedbackIndex += 1
    edgeData[edge.id] = {
      route: 'orthogonal',
      waypoints: [],
      curveOffsets: [],
      routeVertices: [
        sourceStage,
        { x: sourceStage.x, y: laneY },
        { x: targetStage.x, y: laneY },
        targetStage,
      ],
    }
  }

  return { positions, edgeData }
}
