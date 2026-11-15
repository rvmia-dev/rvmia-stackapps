function Badge({ x, y, text, zoom, color = '#76e6ff' }) {
  const fontSize = 10 / zoom
  const height = 18 / zoom
  const width = (text.length * 6.3 + 14) / zoom
  return (
    <g pointerEvents="none">
      <rect x={x - width / 2} y={y - height / 2} width={width} height={height} rx={height / 2} fill="#10202c" stroke={color} strokeWidth={1 / zoom} />
      <text x={x} y={y + fontSize * 0.34} textAnchor="middle" fontSize={fontSize} fontWeight="700" letterSpacing={0.2 / zoom} fill={color}>{text}</text>
    </g>
  )
}

export default function AlignmentGuides({ data, zoom = 1 }) {
  if (!data) return null
  const stroke = 1.25 / Math.max(0.2, zoom)
  return (
    <g className="df-alignment-guides" pointerEvents="none">
      {data.guides.map((guide, index) => {
        const color = guide.label === 'Centro del lienzo' ? '#c4a2ff' : guide.center ? '#64e6bd' : '#45d9f3'
        const x1 = guide.axis === 'x' ? guide.position : guide.from
        const x2 = guide.axis === 'x' ? guide.position : guide.to
        const y1 = guide.axis === 'x' ? guide.from : guide.position
        const y2 = guide.axis === 'x' ? guide.to : guide.position
        return (
          <g key={`guide-${index}`}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={stroke} strokeDasharray={`${5 / zoom} ${4 / zoom}`} opacity=".9" />
            {guide.center && <Badge x={guide.axis === 'x' ? guide.position : guide.from + 78 / zoom} y={guide.axis === 'x' ? guide.from + 12 / zoom : guide.position} text={guide.label === 'Centro del lienzo' ? 'CENTRO LIENZO' : 'CENTRO'} zoom={zoom} color={color} />}
          </g>
        )
      })}
      {data.measurements.map((measure, index) => {
        const midX = (measure.start.x + measure.end.x) / 2
        const midY = (measure.start.y + measure.end.y) / 2
        const cap = 5 / zoom
        return (
          <g key={`measure-${index}`}>
            <line x1={measure.start.x} y1={measure.start.y} x2={measure.end.x} y2={measure.end.y} stroke="#55dfff" strokeWidth={stroke} />
            {measure.axis === 'x' ? <>
              <line x1={measure.start.x} y1={midY - cap} x2={measure.start.x} y2={midY + cap} stroke="#55dfff" strokeWidth={stroke} />
              <line x1={measure.end.x} y1={midY - cap} x2={measure.end.x} y2={midY + cap} stroke="#55dfff" strokeWidth={stroke} />
            </> : <>
              <line x1={midX - cap} y1={measure.start.y} x2={midX + cap} y2={measure.start.y} stroke="#55dfff" strokeWidth={stroke} />
              <line x1={midX - cap} y1={measure.end.y} x2={midX + cap} y2={measure.end.y} stroke="#55dfff" strokeWidth={stroke} />
            </>}
            <Badge x={midX} y={midY - 11 / zoom} text={measure.label} zoom={zoom} />
          </g>
        )
      })}
    </g>
  )
}
