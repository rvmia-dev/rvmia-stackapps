import { bezierPath } from '@diagramador/core/model/geometry.js'

export default function EdgeHandles({ edge, from, to, onDoubleClick }) {
  // Los vértices guardados sustituyen a los waypoints para no dibujar controles duplicados.
  const points = Array.isArray(edge.data?.routeVertices) && edge.data.routeVertices.length
    ? edge.data.routeVertices.map((point, index) => ({ ...point, kind: 'route', index }))
    : (edge.data?.waypoints || []).map((point, index) => ({ ...point, kind: 'waypoint', index }))
  const hasExplicitPath = points.length > 0
  const isBezier = (edge.data?.route || 'bezier') === 'bezier' && !hasExplicitPath
  const curve = isBezier ? bezierPath(from, to, edge.data?.curveOffsets) : null
  const bezierHandles = curve ? [curve.c1, curve.c2] : []

  return (
    <g className="df-edge-handles" aria-label="Puntos de edición de la conexión">
      {bezierHandles.length === 2 && (
        <g className="df-edge-handles__bezier-guides" aria-hidden="true">
          <line x1={from.x} y1={from.y} x2={curve.c1.x} y2={curve.c1.y} />
          <line x1={to.x} y1={to.y} x2={curve.c2.x} y2={curve.c2.y} />
        </g>
      )}
      {bezierHandles.map((point, index) => (
        <circle
          key={`bezier-${index}`}
          className="df-edge-handles__bezier"
          cx={point.x}
          cy={point.y}
          r="3"
          data-edge-id={edge.id}
          data-edge-bezier-handle={index}
          aria-label={`Control Bézier ${index + 1}; arrastra para moldear o doble clic para restablecer`}
          title="Arrastrar para moldear · doble clic para restablecer"
          onDoubleClick={(event) => onDoubleClick?.(event, { kind: 'edge-bezier-handle', edgeId: edge.id, handleIndex: index })}
        />
      ))}
      {points.map((point) => (
        <circle
          key={`${point.kind}-${point.index}`}
          className="df-edge-handles__waypoint"
          cx={point.x}
          cy={point.y}
          r="3"
          data-edge-id={edge.id}
          {...(point.kind === 'route'
            ? { 'data-edge-route-vertex': point.index }
            : { 'data-edge-waypoint': point.index })}
          aria-label={`Punto de quiebre ${point.index + 1}; arrastra para mover o haz doble clic para eliminar`}
          title="Arrastrar para mover · doble clic para eliminar"
          onDoubleClick={(event) => onDoubleClick?.(event, point.kind === 'route'
            ? { kind: 'edge-route-vertex', edgeId: edge.id, vertexIndex: point.index }
            : { kind: 'edge-waypoint', edgeId: edge.id, waypointIndex: point.index })}
        />
      ))}
    </g>
  )
}
