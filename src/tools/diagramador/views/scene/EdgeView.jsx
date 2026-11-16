// A04: vista de una conexión (Bézier en S; punteada si es secundaria). Solo dibuja.
import { memo } from 'react'
import { connectionPath } from '@diagramador/core/model/geometry.js'
import { truncate } from './text.jsx'

export const ARROW_ID = 'df-arrow'

function EdgeView({ edge, from, to, selected, readOnly, onEdgeDoubleClick }) {
  const { d, mid } = connectionPath(from, to, { route: edge.data?.route, curveOffsets: edge.data?.curveOffsets, waypoints: edge.data?.waypoints, routeVertices: edge.data?.routeVertices })
  const lineStyle = edge.data?.lineStyle || (edge.data?.dashed ? 'dashed' : 'solid')
  const arrow = edge.data?.arrow || (edge.data?.dashed ? 'none' : 'end')
  const label = truncate(edge.data?.label, 24)
  const classes = ['df-edge', `df-edge--${lineStyle}`, selected ? 'df-edge--selected' : ''].filter(Boolean).join(' ')
  const lineStyleProps = { stroke: edge.data?.color || undefined, strokeWidth: Number(edge.data?.strokeWidth) || undefined }
  const labelWidth = label.length * 6.2 + 10
  return (
    <g className={classes} data-edge-id={readOnly ? undefined : edge.id}>
      {!readOnly && <path className="df-edge__hit" d={d} onDoubleClick={(event) => onEdgeDoubleClick?.(event, { kind: 'edge', edgeId: edge.id })} />}
      <path className="df-edge__line" d={d} style={lineStyleProps} markerStart={arrow === 'start' || arrow === 'both' ? `url(#${ARROW_ID})` : undefined} markerEnd={arrow === 'end' || arrow === 'both' ? `url(#${ARROW_ID})` : undefined} />
      {label && (
        <g>
          <rect className="df-edge__label-bg" x={mid.x - labelWidth / 2} y={mid.y - 9} width={labelWidth} height={18} rx={4} />
          <text className="df-edge__label" x={mid.x} y={mid.y + 4} textAnchor="middle">{label}</text>
        </g>
      )}
    </g>
  )
}

export default memo(EdgeView)
