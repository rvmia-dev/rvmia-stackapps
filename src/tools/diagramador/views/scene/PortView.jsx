// A04: puerto de un nodo (círculo de 6 px) + etiqueta opcional + botón "+" si la salida está libre.
import { memo } from 'react'
import { NODE_SIZE } from '@diagramador/config/constants.js'

const PLUS_SIZE = 16

function PlusButton({ x, y, nodeId, portId }) {
  const box = { x: x - PLUS_SIZE / 2, y: y - PLUS_SIZE / 2 }
  const c = { x, y }
  return (
    <g className="df-plus" data-plus={`${nodeId}:${portId}`} role="button" aria-label="Agregar nodo conectado">
      <rect className="df-plus__box" x={box.x} y={box.y} width={PLUS_SIZE} height={PLUS_SIZE} rx={3} />
      <path className="df-plus__sign" d={`M ${c.x - 4} ${c.y} H ${c.x + 4} M ${c.x} ${c.y - 4} V ${c.y + 4}`} />
    </g>
  )
}

function HoverPlus({ x, y }) {
  const size = 16
  return (
    <g className="df-port__hoverPlus" aria-hidden="true" pointerEvents="none">
      <rect x={x - size / 2} y={y - size / 2} width={size} height={size} rx={3} />
      <path d={`M ${x - 4} ${y} H ${x + 4} M ${x} ${y - 4} V ${y + 4}`} />
    </g>
  )
}

function PortView({ nodeId, port, x, y, label, showPlus, readOnly }) {
  const r = NODE_SIZE.portRadius / 2 + 1
  const labelPos =
    port.side === 'top'
      ? { x, y: y - 8, anchor: 'middle' }
      : port.side === 'bottom'
        ? { x: x + 6, y: y + 16, anchor: 'start' }
        : port.side === 'right'
        ? { x: x + 8, y: y - 6, anchor: 'start' }
        : { x: x - 8, y: y - 6, anchor: 'end' }
  return (
    <g className="df-port-group">
      {label && (
        <text className="df-port__label" x={labelPos.x} y={labelPos.y} textAnchor={labelPos.anchor}>
          {label}
        </text>
      )}
      {!readOnly && <circle className="df-port__hit" data-port={`${nodeId}:${port.id}`} cx={x} cy={y} r={10} />}
      <circle className="df-port" data-port={readOnly ? undefined : `${nodeId}:${port.id}`} cx={x} cy={y} r={r} />
      {showPlus && !readOnly && <PlusButton x={x} y={y} nodeId={nodeId} portId={port.id} />}
      {!showPlus && !readOnly && <HoverPlus x={x} y={y} />}
    </g>
  )
}

export default memo(PortView)
