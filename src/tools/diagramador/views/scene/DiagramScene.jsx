// A03: escena completa (conexiones debajo, nodos encima). La usan el lienzo del editor
// y el exportador HTML (A08) con readOnly. No conoce el store: recibe datos por props.
import { useMemo } from 'react'
import { getPort, portPosition } from '@diagramador/core/model/ports.js'
import { nodeRect } from '@diagramador/core/model/ports.js'
import { getShape } from '@diagramador/shapes/registry.js'
import EdgeView, { ARROW_ID } from './EdgeView.jsx'
import EdgeHandles from './EdgeHandles.jsx'
import NodeView from './NodeView.jsx'
import './scene.css'

const EMPTY = Object.freeze({ nodes: [], edges: [] })
const NO_ITEMS = Object.freeze([])

export default function DiagramScene({ diagram, selection = EMPTY, readOnly = false, onTextChange, onTextFocus, onEdgeDoubleClick }) {
  const nodes = Array.isArray(diagram?.nodes) ? diagram.nodes : NO_ITEMS
  const edges = Array.isArray(diagram?.edges) ? diagram.edges : NO_ITEMS
  const drawings = Array.isArray(diagram?.drawings) ? diagram.drawings : NO_ITEMS

  const byId = useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes])
  const connectedPorts = useMemo(() => new Set(edges.map((e) => `${e.source}:${e.sourcePort}`)), [edges])
  const selectedNodes = useMemo(() => new Set(selection.nodes), [selection.nodes])
  const selectedEdges = useMemo(() => new Set(selection.edges), [selection.edges])
  const groups = useMemo(() => {
    const members = new Map()
    for (const node of nodes) {
      const groupId = node.data?.groupId
      if (!groupId) continue
      if (!members.has(groupId)) members.set(groupId, [])
      members.get(groupId).push(node)
    }
    return [...members.entries()].filter(([, items]) => items.length > 1).map(([id, items]) => {
      const rects = items.map(nodeRect)
      const left = Math.min(...rects.map((rect) => rect.x)) - 14
      const top = Math.min(...rects.map((rect) => rect.y)) - 30
      const right = Math.max(...rects.map((rect) => rect.x + rect.width)) + 14
      const bottom = Math.max(...rects.map((rect) => rect.y + rect.height)) + 14
      return { id, count: items.length, x: left, y: top, width: right - left, height: bottom - top }
    })
  }, [nodes])

  return (
    <g className={`df-scene${readOnly ? ' df-readonly' : ''}`}>
      <defs>
        <marker id={ARROW_ID} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path className="df-arrow" d="M 0 1 L 9 5 L 0 9 z" />
        </marker>
      </defs>

      <g className="df-drawings" aria-hidden="true">
        {drawings.map((drawing) => (
          <path key={drawing.id} d={drawing.points.map((point, index) => `${index ? 'L' : 'M'} ${point.x} ${point.y}`).join(' ')} fill="none" stroke={drawing.color || '#4a8cff'} strokeWidth={drawing.width || 3} strokeLinecap="round" strokeLinejoin="round" />
        ))}
      </g>

      <g className="df-groups" aria-hidden="true">
        {groups.map((group) => <g key={group.id}><rect x={group.x} y={group.y} width={group.width} height={group.height} rx="14" /><text x={group.x + 10} y={group.y + 17}>GRUPO · {group.count}</text></g>)}
      </g>

      <g className="df-edges">
        {edges.map((edge) => {
          const s = byId.get(edge.source)
          const t = byId.get(edge.target)
          const sp = getPort(s, edge.sourcePort)
          const tp = getPort(t, edge.targetPort)
          if (!sp || !tp) return null
          return (
            <EdgeView
              key={edge.id}
              edge={edge}
              from={portPosition(s, sp)}
              to={portPosition(t, tp)}
              selected={selectedEdges.has(edge.id)}
              readOnly={readOnly}
              onTextChange={onTextChange}
              onTextFocus={onTextFocus}
              onEdgeDoubleClick={onEdgeDoubleClick}
            />
          )
        })}
      </g>

      <g className="df-nodes">
        {nodes.map((node) => {
          const shape = getShape(node.type)
          if (!shape) return null
          return (
            <NodeView
              key={node.id}
              node={node}
              shape={shape}
              selected={selectedNodes.has(node.id)}
              connectedPorts={connectedPorts}
              readOnly={readOnly}
            />
          )
        })}
      </g>

      {!readOnly && <g className="df-edge-handles-layer">
        {edges.filter((edge) => selectedEdges.has(edge.id)).map((edge) => {
          const sourceNode = byId.get(edge.source)
          const targetNode = byId.get(edge.target)
          const sourcePort = getPort(sourceNode, edge.sourcePort)
          const targetPort = getPort(targetNode, edge.targetPort)
          if (!sourcePort || !targetPort) return null
          return <EdgeHandles key={edge.id} edge={edge} from={portPosition(sourceNode, sourcePort)} to={portPosition(targetNode, targetPort)} onDoubleClick={onEdgeDoubleClick} />
        })}
      </g>}
    </g>
  )
}
