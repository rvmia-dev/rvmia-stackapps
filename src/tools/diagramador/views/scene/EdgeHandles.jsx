import { bezierPath } from '@diagramador/core/model/geometry.js'

export default function EdgeHandles({ edge, from, to }) {
  const { c1, c2 } = bezierPath(from, to, edge.data?.curveOffsets)
  const editableCurve = !edge.data?.route || edge.data.route === 'bezier'
  return (
    <g className="df-edge-handles" aria-label="Controles de la conexión">
      {editableCurve && <path className="df-edge-handles__guide" d={`M ${from.x} ${from.y} L ${c1.x} ${c1.y} M ${to.x} ${to.y} L ${c2.x} ${c2.y}`} />}
      <circle className="df-edge-handles__anchor df-edge-handles__anchor--source" cx={from.x} cy={from.y} r="8" data-edge-id={edge.id} data-edge-endpoint="source" aria-label="Mover conexión desde el puerto de salida" />
      <circle className="df-edge-handles__anchor df-edge-handles__anchor--target" cx={to.x} cy={to.y} r="8" data-edge-id={edge.id} data-edge-endpoint="target" aria-label="Mover conexión al puerto de entrada" />
      {editableCurve && <>
        <circle className="df-edge-handles__control" cx={c1.x} cy={c1.y} r="7" data-edge-id={edge.id} data-edge-control="0" aria-label="Ajustar curva desde origen" />
        <circle className="df-edge-handles__control" cx={c2.x} cy={c2.y} r="7" data-edge-id={edge.id} data-edge-control="1" aria-label="Ajustar curva hacia destino" />
      </>}
    </g>
  )
}
