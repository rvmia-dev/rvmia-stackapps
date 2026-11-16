const COLOR_INDEX = { 1: '#d94841', 2: '#d6a529', 3: '#4e9f61', 4: '#2c9eaf', 5: '#356fc4', 6: '#a653a5', 7: '#d9e0e8', 8: '#7c8796', 9: '#a9b3be' }
const uid = () => `cad-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`
const number = (pairs, code, fallback = 0) => {
  const value = Number(pairs.find(([key]) => key === code)?.[1])
  return Number.isFinite(value) ? value : fallback
}
const text = (pairs, code, fallback = '') => pairs.find(([key]) => key === code)?.[1] ?? fallback
const layerData = (name, color = '#263445') => ({ id: `layer-${name}`, name, color, visible: true, locked: false })

/** Lee entidades ASCII DXF habituales y convierte coordenadas CAD (Y hacia arriba) al plano SVG. */
export function parseDxf(source) {
  if (typeof source !== 'string' || !source.trim()) throw new Error('El archivo no contiene texto DXF válido.')
  if (source.includes('\0')) throw new Error('El archivo parece ser DWG binario. Exporta o guarda una copia en formato DXF ASCII para importarla.')
  const lines = source.replace(/^\uFEFF/, '').replace(/\r/g, '').split('\n')
  const pairs = []
  for (let index = 0; index + 1 < lines.length; index += 2) {
    const code = Number(lines[index].trim())
    if (!Number.isInteger(code)) continue
    pairs.push([code, lines[index + 1].trimEnd()])
  }

  const sections = []
  let inEntities = false
  let current = null
  let pendingPolyline = null
  const entities = []
  const layersByName = new Map([['0', layerData('0')]])
  let unsupportedCount = 0
  const convertedY = (value) => -value
  const layerInfo = (entityPairs) => {
    const name = text(entityPairs, 8, '0') || '0'
    const colorIndex = Math.abs(number(entityPairs, 62, 7))
    const color = COLOR_INDEX[colorIndex] || '#263445'
    if (!layersByName.has(name)) layersByName.set(name, layerData(name, color))
    return { layer: name, color }
  }
  const add = (type, entityPairs, geometry) => {
    const style = layerInfo(entityPairs)
    entities.push({ id: uid(), type, ...style, ...geometry })
  }
  const flushPolyline = () => {
    if (pendingPolyline && pendingPolyline.points.length > 1) {
      add('polyline', pendingPolyline.pairs, { points: pendingPolyline.points, closed: Boolean(number(pendingPolyline.pairs, 70) & 1) })
    }
    pendingPolyline = null
  }

  for (const pair of pairs) {
    const [code, value] = pair
    if (code === 0 && value === 'SECTION') { sections.push('SECTION'); continue }
    if (code === 2 && sections.length && !inEntities && value === 'ENTITIES') { inEntities = true; continue }
    if (!inEntities) continue
    if (code === 0 && value === 'ENDSEC') { flushPolyline(); inEntities = false; sections.pop(); current = null; continue }
    if (code === 0) {
      if (current) {
        const type = current.type
        const p = current.pairs
        if (type === 'LINE') add('line', p, { x1: number(p, 10), y1: convertedY(number(p, 20)), x2: number(p, 11), y2: convertedY(number(p, 21)) })
        else if (type === 'CIRCLE') add('circle', p, { cx: number(p, 10), cy: convertedY(number(p, 20)), r: Math.abs(number(p, 40)) })
        else if (type === 'ARC') add('arc', p, { cx: number(p, 10), cy: convertedY(number(p, 20)), r: Math.abs(number(p, 40)), startAngle: -number(p, 50), endAngle: -number(p, 51) })
        else if (type === 'LWPOLYLINE') {
          const points = []
          let x = null
          for (const [group, raw] of p) {
            if (group === 10) { if (x !== null) points.push({ x, y: 0 }); x = Number(raw) }
            if (group === 20 && x !== null) { points.push({ x, y: convertedY(Number(raw)) }); x = null }
          }
          if (points.length > 1) add('polyline', p, { points, closed: Boolean(number(p, 70) & 1) })
        } else if (type === 'POLYLINE') {
          flushPolyline()
          pendingPolyline = { pairs: p, points: [] }
        } else if (type === 'VERTEX' && pendingPolyline) pendingPolyline.points.push({ x: number(p, 10), y: convertedY(number(p, 20)) })
        else if (type === 'SEQEND') flushPolyline()
        else if (type === 'TEXT' || type === 'MTEXT') {
          const valueText = type === 'TEXT' ? text(p, 1) : p.filter(([group]) => group === 1 || group === 3).map(([, part]) => part).join('').replace(/\\P/g, '\n')
          add('text', p, { x: number(p, 10), y: convertedY(number(p, 20)), value: valueText, height: Math.max(1, number(p, 40, 12)), rotation: -number(p, 50) })
        } else if (type === 'POINT') add('point', p, { x: number(p, 10), y: convertedY(number(p, 20)) })
        else if (type === 'ELLIPSE') add('ellipse', p, { cx: number(p, 10), cy: convertedY(number(p, 20)), rx: Math.hypot(number(p, 11), number(p, 21)), ry: Math.hypot(number(p, 11), number(p, 21)) * number(p, 40, 1), rotation: -Math.atan2(number(p, 21), number(p, 11)) * 180 / Math.PI })
        else if (!['SEQEND'].includes(type)) unsupportedCount += 1
      }
      if (value === 'ENDSEC') { flushPolyline(); inEntities = false; sections.pop(); current = null; continue }
      current = { type: value, pairs: [] }
      continue
    }
    if (current) current.pairs.push(pair)
  }
  if (current && inEntities) {
    const p = current.pairs
    if (current.type === 'LINE') add('line', p, { x1: number(p, 10), y1: convertedY(number(p, 20)), x2: number(p, 11), y2: convertedY(number(p, 21)) })
    else if (current.type === 'CIRCLE') add('circle', p, { cx: number(p, 10), cy: convertedY(number(p, 20)), r: Math.abs(number(p, 40)) })
  }
  flushPolyline()
  if (!entities.length) throw new Error('No se encontraron entidades 2D importables en la sección ENTITIES del DXF.')
  return { entities, layers: [...layersByName.values()], unsupportedCount }
}

const pair = (code, value) => `${code}\n${value}`
const fmt = (value) => Number(value).toFixed(4).replace(/\.?0+$/, '')
const dxfLayerName = (entity) => String(entity.layer || '0').replace(/[\r\n]/g, '_')

/** Exporta entidades 2D propias a DXF ASCII R12. */
export function serializeDxf(entities) {
  const out = ['0\nSECTION\n2\nHEADER\n0\nENDSEC\n0\nSECTION\n2\nENTITIES']
  const y = (value) => -Number(value || 0)
  for (const entity of entities) {
    const layer = dxfLayerName(entity)
    if (entity.type === 'point') out.push(['0\nPOINT', pair(8, layer), pair(10, fmt(entity.x)), pair(20, fmt(y(entity.y))), pair(30, '0')].join('\n'))
    else if (entity.type === 'line') out.push(['0\nLINE', pair(8, layer), pair(10, fmt(entity.x1)), pair(20, fmt(y(entity.y1))), pair(30, '0'), pair(11, fmt(entity.x2)), pair(21, fmt(y(entity.y2))), pair(31, '0')].join('\n'))
    else if (entity.type === 'dimension') {
      const dx = entity.x2 - entity.x1, dy = entity.y2 - entity.y1, length = Math.hypot(dx, dy) || 1, offset = entity.offset || 24, nx = -dy / length * offset, ny = dx / length * offset
      const x1 = entity.x1 + nx, y1 = entity.y1 + ny, x2 = entity.x2 + nx, y2 = entity.y2 + ny
      const line = (ax, ay, bx, by) => ['0\nLINE', pair(8, layer), pair(10, fmt(ax)), pair(20, fmt(y(ay))), pair(30, '0'), pair(11, fmt(bx)), pair(21, fmt(y(by))), pair(31, '0')].join('\n')
      out.push(line(entity.x1, entity.y1, x1, y1), line(entity.x2, entity.y2, x2, y2), line(x1, y1, x2, y2))
      out.push(['0\nTEXT', pair(8, layer), pair(10, fmt((x1 + x2) / 2)), pair(20, fmt(y((y1 + y2) / 2 - 5))), pair(30, '0'), pair(40, '12'), pair(1, fmt(length))].join('\n'))
    } else if (entity.type === 'circle') out.push(['0\nCIRCLE', pair(8, layer), pair(10, fmt(entity.cx)), pair(20, fmt(y(entity.cy))), pair(30, '0'), pair(40, fmt(entity.r))].join('\n'))
    else if (entity.type === 'arc') out.push(['0\nARC', pair(8, layer), pair(10, fmt(entity.cx)), pair(20, fmt(y(entity.cy))), pair(30, '0'), pair(40, fmt(entity.r)), pair(50, fmt(-entity.startAngle)), pair(51, fmt(-entity.endAngle))].join('\n'))
    else if (entity.type === 'ellipse') out.push(['0\nELLIPSE', pair(8, layer), pair(10, fmt(entity.cx)), pair(20, fmt(y(entity.cy))), pair(30, '0'), pair(11, fmt(entity.rx * Math.cos(entity.rotation * Math.PI / 180))), pair(21, fmt(-entity.rx * Math.sin(entity.rotation * Math.PI / 180))), pair(31, '0'), pair(40, fmt(entity.ry / Math.max(entity.rx, 0.0001))), pair(41, '0'), pair(42, fmt(Math.PI * 2))].join('\n'))
    else if (entity.type === 'polyline') {
      const flags = entity.closed ? 1 : 0
      out.push(['0\nLWPOLYLINE', pair(8, layer), pair(90, entity.points.length), pair(70, flags), ...entity.points.flatMap((point) => [pair(10, fmt(point.x)), pair(20, fmt(y(point.y)))])].join('\n'))
    } else if (entity.type === 'text') out.push(['0\nTEXT', pair(8, layer), pair(10, fmt(entity.x)), pair(20, fmt(y(entity.y))), pair(30, '0'), pair(40, fmt(entity.height || 12)), pair(1, String(entity.value || '').replace(/[\r\n]/g, ' ')), pair(50, fmt(-entity.rotation || 0))].join('\n'))
  }
  out.push('0\nENDSEC\n0\nEOF')
  return out.join('\n')
}
