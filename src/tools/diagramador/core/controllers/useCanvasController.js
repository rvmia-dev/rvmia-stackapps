// A03/A04: controlador de punteros del lienzo (ratón, lápiz y táctil).
// Modos: pan (fondo) · drag (nodos) · connect (desde un puerto) · marquee (Shift + fondo)
//        · pinch (dos dedos) · plus (botón "+" de una salida libre).
import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import { GRID, ZOOM } from '@diagramador/config/constants.js'
import { createEdge } from '@diagramador/core/model/diagram.js'
import { createId } from '@diagramador/core/model/id.js'
import { bezierPath, distance, rectFromPoints, rectsIntersect, snap, zoomAt } from '@diagramador/core/model/geometry.js'
import { createConnectedNode } from '@diagramador/core/model/operations.js'
import { findNearestPort, getPort, isValidConnection, nodeRect, normalizeConnection, portPosition } from '@diagramador/core/model/ports.js'
import { actions } from '@diagramador/core/store/actions.js'

const DRAG_THRESHOLD = 4 // px de pantalla antes de considerar que hubo arrastre
const PORT_SNAP = 22 // px de pantalla para "imantar" una conexión a un puerto

const HIT_SELECTOR = '[data-image-resize],[data-edge-control],[data-edge-endpoint],[data-plus],[data-port],[data-node-id],[data-edge-id]'

function readTarget(eventTarget) {
  const el = eventTarget?.closest?.(HIT_SELECTOR)
  if (!el) return { kind: 'background' }
  if (el.dataset.imageResize) return { kind: 'image-resize', nodeId: el.dataset.imageResize }
  if (el.dataset.edgeControl !== undefined) return { kind: 'edge-control', edgeId: el.dataset.edgeId, controlIndex: Number(el.dataset.edgeControl) }
  if (el.dataset.edgeEndpoint) return { kind: 'edge-endpoint', edgeId: el.dataset.edgeId, endpoint: el.dataset.edgeEndpoint }
  if (el.dataset.plus) {
    const [nodeId, portId] = el.dataset.plus.split(':')
    return { kind: 'plus', nodeId, portId }
  }
  if (el.dataset.port) {
    const [nodeId, portId] = el.dataset.port.split(':')
    return { kind: 'port', nodeId, portId }
  }
  if (el.dataset.nodeId) return { kind: 'node', nodeId: el.dataset.nodeId }
  return { kind: 'edge', edgeId: el.dataset.edgeId }
}

const pointDistance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
function boundsFromRects(rects) {
  if (!rects.length) return null
  const left = Math.min(...rects.map((rect) => rect.x))
  const top = Math.min(...rects.map((rect) => rect.y))
  const right = Math.max(...rects.map((rect) => rect.x + rect.width))
  const bottom = Math.max(...rects.map((rect) => rect.y + rect.height))
  return { x: left, y: top, width: right - left, height: bottom - top }
}

function calculateDragGuides(movingNodes, fixedNodes, zoom, canvasBounds) {
  const movingBounds = boundsFromRects(movingNodes.map(nodeRect))
  if (!movingBounds) return null
  const fixedRects = fixedNodes.map((node) => ({ node, rect: nodeRect(node) }))
  const tolerance = 7 / Math.max(0.2, zoom)
  const xFeatures = [
    { value: movingBounds.x, type: 'edge' },
    { value: movingBounds.x + movingBounds.width / 2, type: 'center' },
    { value: movingBounds.x + movingBounds.width, type: 'edge' },
  ]
  const yFeatures = [
    { value: movingBounds.y, type: 'edge' },
    { value: movingBounds.y + movingBounds.height / 2, type: 'center' },
    { value: movingBounds.y + movingBounds.height, type: 'edge' },
  ]
  const xMatches = []
  const yMatches = []
  for (const { rect } of fixedRects) {
    const xTargets = [
      { value: rect.x, type: 'edge' },
      { value: rect.x + rect.width / 2, type: 'center' },
      { value: rect.x + rect.width, type: 'edge' },
    ]
    const yTargets = [
      { value: rect.y, type: 'edge' },
      { value: rect.y + rect.height / 2, type: 'center' },
      { value: rect.y + rect.height, type: 'edge' },
    ]
    for (const moving of xFeatures) for (const target of xTargets) {
      const delta = Math.abs(moving.value - target.value)
      if (delta <= tolerance) xMatches.push({ position: (moving.value + target.value) / 2, distance: delta, center: moving.type === 'center' && target.type === 'center', from: Math.min(movingBounds.y, rect.y) - 12, to: Math.max(movingBounds.y + movingBounds.height, rect.y + rect.height) + 12 })
    }
    for (const moving of yFeatures) for (const target of yTargets) {
      const delta = Math.abs(moving.value - target.value)
      if (delta <= tolerance) yMatches.push({ position: (moving.value + target.value) / 2, distance: delta, center: moving.type === 'center' && target.type === 'center', from: Math.min(movingBounds.x, rect.x) - 12, to: Math.max(movingBounds.x + movingBounds.width, rect.x + rect.width) + 12 })
    }
  }
  const closestMatches = (matches) => {
    const selected = []
    for (const match of matches.sort((a, b) => a.distance - b.distance)) {
      if (selected.every((item) => Math.abs(item.position - match.position) > tolerance)) selected.push(match)
      if (selected.length === 3) break
    }
    return selected
  }
  const guides = [
    ...closestMatches(xMatches).map((item) => ({ axis: 'x', ...item, label: item.center ? 'Centro alineado' : 'Borde alineado' })),
    ...closestMatches(yMatches).map((item) => ({ axis: 'y', ...item, label: item.center ? 'Centro alineado' : 'Borde alineado' })),
  ]
  if (canvasBounds) {
    const centerX = canvasBounds.x + canvasBounds.width / 2
    const centerY = canvasBounds.y + canvasBounds.height / 2
    if (Math.abs(movingBounds.x + movingBounds.width / 2 - centerX) <= tolerance) guides.push({ axis: 'x', position: centerX, from: canvasBounds.y, to: canvasBounds.y + canvasBounds.height, center: true, label: 'Centro del lienzo' })
    if (Math.abs(movingBounds.y + movingBounds.height / 2 - centerY) <= tolerance) guides.push({ axis: 'y', position: centerY, from: canvasBounds.x, to: canvasBounds.x + canvasBounds.width, center: true, label: 'Centro del lienzo' })
  }

  const measurements = []
  const chooseMeasurement = (candidates, axis) => {
    const closest = candidates.filter((item) => item.distance >= 0 && item.distance <= 320).sort((a, b) => a.distance - b.distance)[0]
    if (closest && closest.distance > 0) measurements.push({ axis, ...closest, label: `${Math.round(closest.distance)} px` })
  }
  const right = []
  const left = []
  const below = []
  const above = []
  for (const { rect } of fixedRects) {
    const overlapX = Math.min(movingBounds.x + movingBounds.width, rect.x + rect.width) - Math.max(movingBounds.x, rect.x)
    const overlapY = Math.min(movingBounds.y + movingBounds.height, rect.y + rect.height) - Math.max(movingBounds.y, rect.y)
    if (overlapY > 0) {
      const y = (Math.max(movingBounds.y, rect.y) + Math.min(movingBounds.y + movingBounds.height, rect.y + rect.height)) / 2
      if (rect.x >= movingBounds.x + movingBounds.width) right.push({ distance: rect.x - movingBounds.x - movingBounds.width, start: { x: movingBounds.x + movingBounds.width, y }, end: { x: rect.x, y } })
      if (rect.x + rect.width <= movingBounds.x) left.push({ distance: movingBounds.x - rect.x - rect.width, start: { x: rect.x + rect.width, y }, end: { x: movingBounds.x, y } })
    }
    if (overlapX > 0) {
      const x = (Math.max(movingBounds.x, rect.x) + Math.min(movingBounds.x + movingBounds.width, rect.x + rect.width)) / 2
      if (rect.y >= movingBounds.y + movingBounds.height) below.push({ distance: rect.y - movingBounds.y - movingBounds.height, start: { x, y: movingBounds.y + movingBounds.height }, end: { x, y: rect.y } })
      if (rect.y + rect.height <= movingBounds.y) above.push({ distance: movingBounds.y - rect.y - rect.height, start: { x, y: rect.y + rect.height }, end: { x, y: movingBounds.y } })
    }
  }
  chooseMeasurement(right, 'x'); chooseMeasurement(left, 'x'); chooseMeasurement(below, 'y'); chooseMeasurement(above, 'y')
  return { guides, measurements }
}

function distanceToSegment(point, a, b) {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const length = dx * dx + dy * dy
  if (!length) return pointDistance(point, a)
  const t = Math.max(0, Math.min(1, ((point.x - a.x) * dx + (point.y - a.y) * dy) / length))
  return pointDistance(point, { x: a.x + t * dx, y: a.y + t * dy })
}

/**
 * @param {{ state, dispatch, vp, snapToGrid?: boolean }} params
 *   state: estado del editor · dispatch: del store · vp: resultado de useViewport
 */
export function useCanvasController({ state, dispatch, vp, snapToGrid = false, gridSize = GRID.size, tool = 'select', onTextPlace }) {
  const stateRef = useRef(state)
  useLayoutEffect(() => {
    stateRef.current = state
  }, [state])
  const gesture = useRef(null)
  const pointers = useRef(new Map())
  const [draft, setDraft] = useState(null) // { from:{x,y,side}, to:{x,y,side?}, valid }
  const [marquee, setMarquee] = useState(null) // { x, y, width, height } en mundo
  const [drawingDraft, setDrawingDraft] = useState(null)
  const [alignmentGuides, setAlignmentGuides] = useState(null)

  const finish = useCallback(() => {
    gesture.current = null
    setDraft(null)
    setMarquee(null)
    setDrawingDraft(null)
    setAlignmentGuides(null)
  }, [])

  const startPinch = useCallback(() => {
    const [a, b] = [...pointers.current.values()]
    const local = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
    gesture.current = { mode: 'pinch', startDistance: distance(a, b) || 1, startViewport: vp.viewportRef.current, anchor: local }
    setDraft(null)
    setMarquee(null)
  }, [vp])

  const onPointerDown = useCallback(
    (event) => {
      try {
        if (event.button !== 0 && event.button !== 1 && event.button !== 2) return
        event.currentTarget.setPointerCapture?.(event.pointerId)
        const local = vp.toLocal(event.clientX, event.clientY)
        pointers.current.set(event.pointerId, local)
        if (pointers.current.size === 2) {
          startPinch()
          return
        }
        if (pointers.current.size > 2) return

        const world = vp.toWorld(event.clientX, event.clientY)
        const target = event.button === 1 || event.button === 2 ? { kind: 'background' } : readTarget(event.target)
        const { present: diagram, selection } = stateRef.current
        const additive = event.shiftKey || event.ctrlKey || event.metaKey
        const base = { startLocal: local, startWorld: world, moved: false, pointerId: event.pointerId, rightButton: event.button === 2 }

        if (target.kind === 'image-resize') {
          const node = diagram.nodes.find((item) => item.id === target.nodeId)
          if (!node) return
          dispatch(actions.setSelection([node.id], []))
          dispatch(actions.checkpoint())
          gesture.current = { ...base, mode: 'image-resize', nodeId: node.id, width: Number(node.data?.width) || 240, height: Number(node.data?.height) || 160 }
          return
        }

        if (target.kind === 'edge-control' || target.kind === 'edge-endpoint') {
          const edge = diagram.edges.find((item) => item.id === target.edgeId)
          const sourceNode = diagram.nodes.find((node) => node.id === edge?.source)
          const targetNode = diagram.nodes.find((node) => node.id === edge?.target)
          const sourcePort = getPort(sourceNode, edge?.sourcePort)
          const targetPort = getPort(targetNode, edge?.targetPort)
          if (!edge || !sourcePort || !targetPort) return
          dispatch(actions.setSelection([], [edge.id]))
          dispatch(actions.checkpoint())
          if (target.kind === 'edge-control') {
            const curve = bezierPath(portPosition(sourceNode, sourcePort), portPosition(targetNode, targetPort), edge.data?.curveOffsets)
            gesture.current = { ...base, mode: 'edge-control', edgeId: edge.id, controlIndex: target.controlIndex, baseControl: target.controlIndex === 0 ? curve.baseC1 : curve.baseC2 }
          } else {
            gesture.current = { ...base, mode: 'edge-endpoint', edgeId: edge.id, endpoint: target.endpoint }
          }
          return
        }

        if (event.button === 2) {
          gesture.current = { ...base, mode: 'marquee', additive }
          return
        }

        if (tool === 'pencil') {
          gesture.current = { ...base, mode: 'draw', points: [world] }
          setDrawingDraft({ color: '#4a8cff', width: 3, points: [world] })
          return
        }
        if (tool === 'text' && target.kind === 'background') {
          onTextPlace?.(world)
          return
        }
        if (tool === 'eraser') {
          if (target.kind === 'node' || target.kind === 'edge' || target.kind === 'port' || target.kind === 'plus') {
            const nodeId = target.nodeId
            dispatch(actions.setSelection(nodeId ? [nodeId] : [], target.edgeId ? [target.edgeId] : []))
            dispatch(actions.deleteSelection())
          } else {
            const tolerance = 14 / Math.max(0.2, vp.viewportRef.current.zoom || 1)
            const nearest = (diagram.drawings || []).map((drawing) => ({ drawing, distance: Math.min(...drawing.points.slice(1).map((point, index) => distanceToSegment(world, drawing.points[index], point))) })).sort((a, b) => a.distance - b.distance)[0]
            if (nearest && nearest.distance <= tolerance) dispatch(actions.deleteDrawing(nearest.drawing.id))
          }
          finish()
          return
        }
        if (tool === 'pan') {
          gesture.current = { ...base, mode: 'pan', startViewport: vp.viewportRef.current }
          return
        }
        if (tool === 'connect' && target.kind !== 'port' && target.kind !== 'plus') {
          gesture.current = { ...base, mode: 'none' }
          return
        }

        switch (target.kind) {
          case 'plus': {
            const node = diagram.nodes.find((item) => item.id === target.nodeId)
            const port = getPort(node, target.portId)
            if (!node || !port || port.kind !== 'out') return
            const from = portPosition(node, port)
            gesture.current = { ...base, mode: 'connect', origin: { nodeId: node.id, port }, plusClick: true }
            setDraft({ from, to: { ...world }, valid: false })
            break
          }
          case 'port': {
            const node = diagram.nodes.find((n) => n.id === target.nodeId)
            const port = getPort(node, target.portId)
            if (!node || !port) return
            const from = portPosition(node, port)
            gesture.current = { ...base, mode: 'connect', origin: { nodeId: node.id, port } }
            setDraft({ from, to: { ...world }, valid: false })
            break
          }
          case 'node': {
            const targetNode = diagram.nodes.find((node) => node.id === target.nodeId)
            const groupId = targetNode?.data?.groupId
            const groupIds = groupId ? diagram.nodes.filter((node) => node.data?.groupId === groupId).map((node) => node.id) : [target.nodeId]
            const isSelected = selection.nodes.includes(target.nodeId)
            let nodes = selection.nodes
            if (additive) {
              nodes = isSelected ? nodes.filter((id) => id !== target.nodeId) : [...nodes, target.nodeId]
              dispatch(actions.setSelection(nodes, selection.edges))
            } else if (!isSelected) {
              nodes = groupId ? groupIds : [target.nodeId]
              dispatch(actions.setSelection(nodes, []))
            }
            const origins = {}
            for (const n of diagram.nodes) if (nodes.includes(n.id)) origins[n.id] = { ...n.position }
            dispatch(actions.checkpoint())
            gesture.current = { ...base, mode: 'drag', nodeId: target.nodeId, origins, collapseTo: !additive && isSelected && !groupId ? target.nodeId : null }
            break
          }
          case 'edge':
            if (additive) {
              const has = selection.edges.includes(target.edgeId)
              dispatch(actions.setSelection(selection.nodes, has ? selection.edges.filter((id) => id !== target.edgeId) : [...selection.edges, target.edgeId]))
            } else {
              dispatch(actions.setSelection([], [target.edgeId]))
            }
            gesture.current = { ...base, mode: 'none' }
            break
          default:
            gesture.current = { ...base, mode: 'pan', startViewport: vp.viewportRef.current }
        }
      } catch (error) {
        console.error('[CANVAS › PUNTERO] Falló pointerdown:', error)
        finish()
      }
    },
    [dispatch, finish, onTextPlace, startPinch, tool, vp],
  )

  const onPointerMove = useCallback(
    (event) => {
      try {
        if (!pointers.current.has(event.pointerId)) return
        const local = vp.toLocal(event.clientX, event.clientY)
        pointers.current.set(event.pointerId, local)
        const g = gesture.current
        if (!g) return

        if (g.mode === 'pinch') {
          const [a, b] = [...pointers.current.values()]
          if (!a || !b) return
          const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
          const scale = distance(a, b) / g.startDistance
          const zoomed = zoomAt(g.startViewport, g.startViewport.zoom * scale, g.anchor, { min: ZOOM.min, max: ZOOM.max })
          vp.setViewport({ ...zoomed, x: zoomed.x + (mid.x - g.anchor.x), y: zoomed.y + (mid.y - g.anchor.y) })
          return
        }
        if (event.pointerId !== g.pointerId) return
        if (!g.moved && distance(local, g.startLocal) < DRAG_THRESHOLD) return
        g.moved = true
        const world = vp.toWorld(event.clientX, event.clientY)
        const diagram = stateRef.current.present

        switch (g.mode) {
          case 'image-resize': {
            const node = diagram.nodes.find((item) => item.id === g.nodeId)
            if (node) dispatch(actions.updateNodeData(g.nodeId, { width: Math.max(80, g.width + world.x - g.startWorld.x), height: Math.max(60, g.height + world.y - g.startWorld.y) }, true))
            break
          }
          case 'pan':
            vp.setViewport({ ...g.startViewport, x: g.startViewport.x + (local.x - g.startLocal.x), y: g.startViewport.y + (local.y - g.startLocal.y) })
            break
          case 'drag': {
            const dx = world.x - g.startWorld.x
            const dy = world.y - g.startWorld.y
            const positions = {}
            for (const [id, o] of Object.entries(g.origins)) {
              positions[id] = snapToGrid ? { x: snap(o.x + dx, gridSize), y: snap(o.y + dy, gridSize) } : { x: o.x + dx, y: o.y + dy }
            }
            dispatch(actions.moveNodes(positions, true))
            const movingNodes = diagram.nodes.filter((node) => positions[node.id]).map((node) => ({ ...node, position: positions[node.id] }))
            const fixedNodes = diagram.nodes.filter((node) => !positions[node.id])
            const center = vp.visibleCenterWorld()
            const zoom = vp.viewportRef.current.zoom || 1
            const canvasBounds = { x: center.x - vp.size.width / zoom / 2, y: center.y - vp.size.height / zoom / 2, width: vp.size.width / zoom, height: vp.size.height / zoom }
            setAlignmentGuides(calculateDragGuides(movingNodes, fixedNodes, zoom, canvasBounds))
            break
          }
          case 'edge-control': {
            const edge = stateRef.current.present.edges.find((item) => item.id === g.edgeId)
            if (!edge || !Number.isInteger(g.controlIndex) || g.controlIndex < 0 || g.controlIndex > 1) break
            const offsets = Array.isArray(edge.data?.curveOffsets) ? edge.data.curveOffsets.map((point) => ({ x: Number(point?.x) || 0, y: Number(point?.y) || 0 })) : [{ x: 0, y: 0 }, { x: 0, y: 0 }]
            offsets[g.controlIndex] = { x: world.x - g.baseControl.x, y: world.y - g.baseControl.y }
            dispatch(actions.updateEdgeData(g.edgeId, { curveOffsets: offsets }, true))
            break
          }
          case 'edge-endpoint': {
            const current = stateRef.current.present
            const edge = current.edges.find((item) => item.id === g.edgeId)
            if (!edge) break
            const otherEdges = current.edges.filter((item) => item.id !== edge.id)
            const diagramWithoutEdge = { ...current, edges: otherEdges }
            const nearest = findNearestPort(diagramWithoutEdge, world, PORT_SNAP / Math.max(0.2, vp.viewportRef.current.zoom || 1), (node, port) => {
              const connection = g.endpoint === 'source'
                ? { source: node.id, sourcePort: port.id, target: edge.target, targetPort: edge.targetPort }
                : { source: edge.source, sourcePort: edge.sourcePort, target: node.id, targetPort: port.id }
              return isValidConnection(diagramWithoutEdge, connection)
            })
            if (nearest) {
              const patch = g.endpoint === 'source'
                ? { source: nearest.nodeId, sourcePort: nearest.port.id }
                : { target: nearest.nodeId, targetPort: nearest.port.id }
              const connection = {
                source: g.endpoint === 'source' ? patch.source : edge.source,
                sourcePort: g.endpoint === 'source' ? patch.sourcePort : edge.sourcePort,
                target: g.endpoint === 'target' ? patch.target : edge.target,
                targetPort: g.endpoint === 'target' ? patch.targetPort : edge.targetPort,
              }
              dispatch(actions.reconnectEdge(g.edgeId, connection, true))
            }
            break
          }
          case 'connect': {
            const diagram = stateRef.current.present
            const zoom = vp.viewportRef.current.zoom || 1
            const nearest = findNearestPort(diagram, world, PORT_SNAP / zoom, (node, port) =>
              isValidConnection(diagram, normalizeConnection(g.origin, { nodeId: node.id, port })),
            )
            setDraft((d) => (d ? { ...d, to: nearest ? nearest.position : world, valid: Boolean(nearest) } : d))
            g.nearest = nearest
            break
          }
          case 'edge-endpoint':
          case 'edge-control':
          case 'image-resize':
            break
          case 'marquee':
            setMarquee(rectFromPoints(g.startWorld, world))
            break
          case 'draw': {
            const last = g.points[g.points.length - 1]
            if (pointDistance(last, world) >= 2 / Math.max(0.2, vp.viewportRef.current.zoom || 1)) {
              g.points.push(world)
              setDrawingDraft({ color: '#4a8cff', width: 3, points: g.points })
            }
            break
          }
          default:
        }
      } catch (error) {
        console.error('[CANVAS › PUNTERO] Falló pointermove:', error)
      }
    },
    [dispatch, gridSize, snapToGrid, vp],
  )

  const onPointerUp = useCallback(
    (event) => {
      try {
        pointers.current.delete(event.pointerId)
        const g = gesture.current
        if (!g) return
        if (g.mode === 'pinch') {
          if (pointers.current.size < 2) finish()
          return
        }
        if (event.pointerId !== g.pointerId) return
        const { present: diagram, selection } = stateRef.current

        switch (g.mode) {
          case 'plus':
            if (!g.moved) {
              const created = createConnectedNode(diagram, g.nodeId, g.portId)
              if (created) dispatch(actions.addNodeConnected(created.node, created.edge))
            }
            break
          case 'connect': {
            // Toque sin arrastre sobre un puerto (común en móvil con zoom bajo) = seleccionar el nodo
            if (!g.moved) {
              if (g.plusClick) {
                const created = createConnectedNode(diagram, g.origin.nodeId, g.origin.port.id)
                if (created) dispatch(actions.addNodeConnected(created.node, created.edge))
              } else {
                dispatch(actions.setSelection([g.origin.nodeId], []))
              }
              break
            }
            const conn = g.nearest ? normalizeConnection(g.origin, { nodeId: g.nearest.nodeId, port: g.nearest.port }) : null
            if (conn && isValidConnection(diagram, conn)) dispatch(actions.addEdge(createEdge(conn)))
            break
          }
          case 'drag':
            if (!g.moved && g.collapseTo && selection.nodes.length > 1) dispatch(actions.setSelection([g.collapseTo], []))
            break
          case 'edge-endpoint':
          case 'edge-control':
            break
          case 'marquee':
            if (g.moved) {
              const rect = rectFromPoints(g.startWorld, vp.toWorld(event.clientX, event.clientY))
              const hits = diagram.nodes.filter((node) => rectsIntersect(nodeRect(node), rect)).map((node) => node.id)
              const selectedNodes = g.additive ? [...new Set([...selection.nodes, ...hits])] : hits
              dispatch(actions.setSelection(selectedNodes, g.additive ? selection.edges : []))
            } else if (!g.additive && !g.rightButton) {
              dispatch(actions.clearSelection())
            }
            break
          case 'draw': {
            const end = vp.toWorld(event.clientX, event.clientY)
            const last = g.points[g.points.length - 1]
            if (pointDistance(last, end) > 1) g.points.push(end)
            if (g.points.length > 1) dispatch(actions.addDrawing({ id: createId('drawing'), color: '#4a8cff', width: 3, points: g.points }))
            break
          }
          case 'pan':
            if (!g.moved) dispatch(actions.clearSelection())
            break
          default:
        }
      } catch (error) {
        console.error('[CANVAS › PUNTERO] Falló pointerup:', error)
      } finally {
        if (gesture.current?.mode !== 'pinch') finish()
      }
    },
    [dispatch, finish, vp],
  )

  const onPointerCancel = useCallback(
    (event) => {
      pointers.current.delete(event.pointerId)
      finish()
    },
    [finish],
  )

  return { handlers: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel }, draft, marquee, drawingDraft, alignmentGuides }
}
