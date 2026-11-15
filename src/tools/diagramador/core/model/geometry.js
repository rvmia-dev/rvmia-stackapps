// A02: geometría pura del lienzo (sin React ni DOM).
// Convención: el viewport es { x, y, zoom } y pantalla = mundo * zoom + (x, y).

export const clamp = (value, min, max) => Math.min(max, Math.max(min, Number(value) || 0))

export const snap = (value, grid) => (grid > 0 ? Math.round((Number(value) || 0) / grid) * grid : Number(value) || 0)

export function screenToWorld(point, viewport) {
  const zoom = Number(viewport?.zoom) || 1
  return {
    x: ((Number(point?.x) || 0) - (Number(viewport?.x) || 0)) / zoom,
    y: ((Number(point?.y) || 0) - (Number(viewport?.y) || 0)) / zoom,
  }
}

export function worldToScreen(point, viewport) {
  const zoom = Number(viewport?.zoom) || 1
  return {
    x: (Number(point?.x) || 0) * zoom + (Number(viewport?.x) || 0),
    y: (Number(point?.y) || 0) * zoom + (Number(viewport?.y) || 0),
  }
}

/**
 * Zoom manteniendo fijo el punto de pantalla `anchor` (cursor o centro del pellizco).
 */
export function zoomAt(viewport, nextZoom, anchor, limits = { min: 0.2, max: 2.5 }) {
  const zoom = clamp(nextZoom, limits.min, limits.max)
  const world = screenToWorld(anchor, viewport)
  return {
    zoom,
    x: (Number(anchor?.x) || 0) - world.x * zoom,
    y: (Number(anchor?.y) || 0) - world.y * zoom,
  }
}

/** Rectángulo normalizado a partir de dos puntos. */
export function rectFromPoints(a, b) {
  const x = Math.min(a.x, b.x)
  const y = Math.min(a.y, b.y)
  return { x, y, width: Math.abs(a.x - b.x), height: Math.abs(a.y - b.y) }
}

export function rectsIntersect(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y
}

/** Caja que envuelve una lista de rectángulos; null si la lista está vacía. */
export function boundsOf(rects) {
  if (!Array.isArray(rects) || rects.length === 0) return null
  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity
  for (const r of rects) {
    minX = Math.min(minX, r.x)
    minY = Math.min(minY, r.y)
    maxX = Math.max(maxX, r.x + r.width)
    maxY = Math.max(maxY, r.y + r.height)
  }
  return { x: minX, y: minY, width: maxX - minX, height: maxY - minY }
}

/** Viewport que encuadra `bounds` dentro de un contenedor `size` con margen. */
export function fitBounds(bounds, size, padding = 48, limits = { min: 0.2, max: 2.5 }) {
  const width = Number(size?.width) || 0
  const height = Number(size?.height) || 0
  if (!bounds || width <= 0 || height <= 0) return { x: 0, y: 0, zoom: 1 }
  const zoom = clamp(
    Math.min((width - padding * 2) / Math.max(bounds.width, 1), (height - padding * 2) / Math.max(bounds.height, 1)),
    limits.min,
    Math.min(limits.max, 1.25),
  )
  return {
    zoom,
    x: (width - bounds.width * zoom) / 2 - bounds.x * zoom,
    y: (height - bounds.height * zoom) / 2 - bounds.y * zoom,
  }
}

const SIDE_VECTOR = {
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
  top: { x: 0, y: -1 },
  bottom: { x: 0, y: 1 },
}

/**
 * Curva Bézier en S entre dos puertos. `from`/`to` = { x, y, side }.
 * @returns {{ d: string, mid: {x:number,y:number} }}
 */
export function bezierPath(from, to, curveOffsets = []) {
  const distance = Math.hypot(to.x - from.x, to.y - from.y)
  const strength = clamp(distance / 2, 40, 160)
  const v1 = SIDE_VECTOR[from.side] || SIDE_VECTOR.right
  const v2 = SIDE_VECTOR[to.side] || SIDE_VECTOR.left
  const baseC1 = { x: from.x + v1.x * strength, y: from.y + v1.y * strength }
  const baseC2 = { x: to.x + v2.x * strength, y: to.y + v2.y * strength }
  const offset = (index) => ({
    x: Number.isFinite(Number(curveOffsets?.[index]?.x)) ? Number(curveOffsets[index].x) : 0,
    y: Number.isFinite(Number(curveOffsets?.[index]?.y)) ? Number(curveOffsets[index].y) : 0,
  })
  const firstOffset = offset(0)
  const secondOffset = offset(1)
  const c1 = { x: baseC1.x + firstOffset.x, y: baseC1.y + firstOffset.y }
  const c2 = { x: baseC2.x + secondOffset.x, y: baseC2.y + secondOffset.y }
  // Punto medio de la Bézier cúbica (t = 0.5)
  const mid = {
    x: 0.125 * from.x + 0.375 * c1.x + 0.375 * c2.x + 0.125 * to.x,
    y: 0.125 * from.y + 0.375 * c1.y + 0.375 * c2.y + 0.125 * to.y,
  }
  return { d: `M ${from.x} ${from.y} C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${to.x} ${to.y}`, mid, c1, c2, baseC1, baseC2 }
}

/** Ruta de conexión editable: curva, recta, codo horizontal u ortogonal escalonada. */
export function connectionPath(from, to, { route = 'bezier', curveOffsets = [] } = {}) {
  if (route === 'straight') {
    return { d: `M ${from.x} ${from.y} L ${to.x} ${to.y}`, mid: { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 } }
  }
  if (route === 'orthogonal') {
    const elbowX = (from.x + to.x) / 2
    return {
      d: `M ${from.x} ${from.y} H ${elbowX} V ${to.y} H ${to.x}`,
      mid: { x: elbowX, y: (from.y + to.y) / 2 },
    }
  }
  if (route === 'step') {
    const elbowY = (from.y + to.y) / 2
    return {
      d: `M ${from.x} ${from.y} V ${elbowY} H ${to.x} V ${to.y}`,
      mid: { x: (from.x + to.x) / 2, y: elbowY },
    }
  }
  return bezierPath(from, to, curveOffsets)
}

export const distance = (a, b) => Math.hypot((a?.x || 0) - (b?.x || 0), (a?.y || 0) - (b?.y || 0))
