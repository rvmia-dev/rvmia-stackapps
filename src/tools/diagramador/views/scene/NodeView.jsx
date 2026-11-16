// A03: vista de un nodo según su variante (square · pill · wide · circle). Solo dibuja.
import { createElement, memo } from 'react'
import { Zap } from 'lucide-react'
import { theme } from '@diagramador/config/theme.js'
import { getPorts, nodeOrientation, nodeRect, portPosition } from '@diagramador/core/model/ports.js'
import { categoryColor } from '@diagramador/shapes/categories.js'
import { getIcon } from '@diagramador/shapes/icons.js'
import PortView from './PortView.jsx'
import { truncate } from './text.jsx'

const RADIUS = 14

function pillPath(w, h) {
  const r = h / 2
  return `M ${r} 0 H ${w - RADIUS} Q ${w} 0 ${w} ${RADIUS} V ${h - RADIUS} Q ${w} ${h} ${w - RADIUS} ${h} H ${r} A ${r} ${r} 0 0 1 ${r} 0 Z`
}

function Body({ variant, w, h }) {
  if (variant === 'pill') return <path className="df-node__body" d={pillPath(w, h)} />
  if (variant === 'circle') return <circle className="df-node__body" cx={w / 2} cy={h / 2} r={w / 2} />
  if (variant === 'diamond') return <polygon className="df-node__body" points={w / 2 + ',0 ' + w + ',' + h / 2 + ' ' + w / 2 + ',' + h + ' 0,' + h / 2} />
  if (variant === 'parallelogram' || variant === 'duct') return <polygon className="df-node__body" points={w * 0.12 + ',0 ' + w + ',0 ' + w * 0.88 + ',' + h + ' 0,' + h} />
  if (variant === 'ellipse' || variant === 'ellipse-dashed') return <ellipse className="df-node__body" cx={w / 2} cy={h / 2} rx={w * 0.48} ry={h * 0.46} />
  if (variant === 'cylinder') return <g><path className="df-node__body" d={`M 1 14 C 1 2 ${w - 1} 2 ${w - 1} 14 V ${h - 14} C ${w - 1} ${h + 2} 1 ${h + 2} 1 ${h - 14} Z`} /><ellipse className="df-node__body" cx={w / 2} cy={14} rx={w / 2 - 1} ry={12} /><path className="df-node__detail" d={`M 1 ${h - 14} C 1 ${h + 2} ${w - 1} ${h + 2} ${w - 1} ${h - 14}`} /></g>
  if (variant === 'entity' || variant === 'weak-entity') return <g><rect className="df-node__body" x="1" y="1" width={w - 2} height={h - 2} rx="2" />{variant === 'weak-entity' && <rect className="df-node__detail" x="7" y="7" width={w - 14} height={h - 14} rx="1" />}</g>
  if (variant === 'package') return <path className="df-node__body" d={`M 1 12 H ${w * .38} L ${w * .48} 2 H ${w - 1} V ${h - 1} H 1 Z`} />
  if (variant === 'component') return <g><rect className="df-node__body" x="1" y="1" width={w - 2} height={h - 2} rx={RADIUS} /><path className="df-node__detail" d={`M 1 ${h * .34} H ${w * .12} V ${h * .66} H 1 M ${w - 1} ${h * .34} H ${w * .88} V ${h * .66} H ${w - 1}`} /></g>
  if (variant === 'class') return <g><rect className="df-node__body" width={w} height={h} rx="3" /><path className="df-node__detail" d={`M 0 ${h * .34} H ${w} M 0 ${h * .68} H ${w}`} /></g>
  if (variant === 'note') return <path className="df-node__body" d={`M 1 1 H ${w - 20} L ${w - 1} 20 V ${h - 1} H 1 Z M ${w - 20} 1 V 20 H ${w - 1}`} />
  if (variant === 'cloud') return <path className="df-node__body" d={`M ${w * .2} ${h * .78} C ${w * .02} ${h * .78} 0 ${h * .55} ${w * .12} ${h * .43} C ${w * .12} ${h * .16} ${w * .4} ${h * .08} ${w * .55} ${h * .25} C ${w * .75} ${h * .08} ${w * .98} ${h * .24} ${w * .91} ${h * .47} C ${w * 1.1} ${h * .55} ${w * .98} ${h * .8} ${w * .78} ${h * .8} Z`} />
  if (variant === 'actor') return <g className="df-node__actor"><circle cx={w / 2} cy={18} r="11" /><path d={`M ${w / 2} 29 V ${h * .63} M ${w * .23} ${h * .42} H ${w * .77} M ${w / 2} ${h * .63} L ${w * .27} ${h - 3} M ${w / 2} ${h * .63} L ${w * .73} ${h - 3}`} /></g>
  return <rect className="df-node__body" width={w} height={h} rx={RADIUS} />
}

function NodeView({ node, shape, selected, connectedPorts, readOnly, onTextChange, onTextFocus }) {
  const { width: w, height: h } = nodeRect(node)
  const data = node.data || {}
  const orientation = nodeOrientation(node)
  const bounds = nodeRect(node)
  const transformed = Boolean(orientation.rotation || orientation.flipX || orientation.flipY)
  const transform = `translate(${bounds.width / 2} ${bounds.height / 2}) rotate(${orientation.rotation}) scale(${orientation.flipX ? -1 : 1} ${orientation.flipY ? -1 : 1}) translate(${-w / 2} ${-h / 2})`
  const color = categoryColor(data.category)
  const isWide = shape.variant === 'wide'
  const iconSize = isWide ? 28 : shape.variant === 'circle' ? 24 : 30
  const iconPos = isWide ? { x: 16, y: (h - iconSize) / 2 } : { x: (w - iconSize) / 2, y: (h - iconSize) / 2 }
  const origin = { ...node, position: { x: 0, y: 0 } }
  const classes = ['df-node', `df-node--${shape.variant}`, shape.variant === 'pill' ? 'df-node--trigger' : '', selected ? 'df-node--selected' : '']
    .filter(Boolean)
    .join(' ')

  return (
    <g className={classes} transform={`translate(${node.position.x} ${node.position.y})`} data-node-id={readOnly ? undefined : node.id}>
      <title>{data.description ? `${data.label}: ${data.description}` : data.label}</title>
      <g transform={transform}>
        {shape.variant === 'pill' && (
          <Zap x={-24} y={h / 2 - 9} width={18} height={18} color={theme.accent.trigger} fill={theme.accent.trigger} strokeWidth={1.5} aria-hidden="true" />
        )}
        <Body variant={shape.variant} w={w} h={h} />
        {node.type === 'forms.image' && data.imageData && <image href={data.imageData} x="8" y="8" width={w - 16} height={h - 16} preserveAspectRatio="xMidYMid meet" />}
        {node.type === 'forms.text-block' && !readOnly && <foreignObject x="10" y="10" width={w - 20} height={h - 20}>
          <textarea xmlns="http://www.w3.org/1999/xhtml" aria-label="Escribir texto en el lienzo" placeholder="Escribe aquí…" value={data.textContent || ''} onFocus={onTextFocus} onChange={(event) => onTextChange?.(node.id, event.target.value)} onPointerDown={(event) => event.stopPropagation()} onClick={(event) => event.stopPropagation()} style={{ width: '100%', height: '100%', boxSizing: 'border-box', padding: 4, border: 0, outline: 0, resize: 'none', overflow: 'hidden', background: 'transparent', color: data.textColor || '#e4e4ea', font: `${{ regular: 400, medium: 500, bold: 700 }[data.fontWeight] || 400} ${{ small: 12, body: 14, large: 18, title: 22 }[data.fontSize] || 14}px "Google Sans Flex", "Google Sans", Roboto, Arial, sans-serif`, textAlign: data.textAlign || 'left', lineHeight: 1.35 }} />
        </foreignObject>}
        {node.type === 'forms.text-block' && readOnly && <text x="14" y="30" fill={data.textColor || '#e4e4ea'} fontSize="14">{String(data.textContent || '').slice(0, 60)}</text>}
        {!['actor', 'forms.image', 'forms.text-block'].includes(node.type) && shape.variant !== 'actor' && createElement(getIcon(data.icon), {
          x: iconPos.x, y: iconPos.y, width: iconSize, height: iconSize, color, strokeWidth: 1.75, 'aria-hidden': 'true',
        })}
      </g>
      {node.type === 'forms.image' && selected && <g className="df-image-resize" transform={`translate(${w} ${h})`}><rect x="-9" y="-9" width="18" height="18" rx="3" fill="#4a8cff" stroke="#fff" strokeWidth="2" data-image-resize={node.id} aria-label="Cambiar tamaño de imagen" /></g>}

      {['forms.text-block', 'forms.image'].includes(node.type) ? null : transformed ? (
        <>
          <text className="df-node__label" x={bounds.width / 2} y={bounds.height + 18} textAnchor="middle">{truncate(data.label, 18)}</text>
          {data.subtitle && <text className="df-node__subtitle" x={bounds.width / 2} y={bounds.height + 33} textAnchor="middle">{truncate(data.subtitle, 22)}</text>}
        </>
      ) : isWide ? (
        <>
          <text className="df-node__label" x={56} y={h / 2 - 3}>{truncate(data.label, 18)}</text>
          {data.subtitle && <text className="df-node__subtitle" x={56} y={h / 2 + 14}>{truncate(data.subtitle, 22)}</text>}
        </>
      ) : (
        <>
          <text className="df-node__label" x={w / 2} y={h + 18} textAnchor="middle">{truncate(data.label, 18)}</text>
          {data.subtitle && (
            <text className="df-node__subtitle" x={w / 2} y={h + 33} textAnchor="middle">{truncate(data.subtitle, 22)}</text>
          )}
        </>
      )}

      {getPorts(node).map((port) => {
        const pos = portPosition(origin, port)
        const label = port.labelField ? data[port.labelField] : port.label
        const showPlus = port.kind === 'out' && !connectedPorts?.has(`${node.id}:${port.id}`)
        return (
          <PortView key={port.id} nodeId={node.id} port={port} x={pos.x} y={pos.y} label={label} showPlus={showPlus} readOnly={readOnly} />
        )
      })}
    </g>
  )
}

export default memo(NodeView)

