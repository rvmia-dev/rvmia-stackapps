import { describe, expect, it } from 'vitest'
import { bezierPath, boundsOf, fitBounds, screenToWorld, snap, worldToScreen, zoomAt } from '@diagramador/core/model/geometry.js'

describe('geometry', () => {
  it('convierte pantalla ↔ mundo con el viewport', () => {
    const vp = { x: 100, y: 50, zoom: 2 }
    expect(screenToWorld({ x: 300, y: 250 }, vp)).toEqual({ x: 100, y: 100 })
    expect(worldToScreen({ x: 100, y: 100 }, vp)).toEqual({ x: 300, y: 250 })
  })

  it('zoomAt mantiene fijo el punto bajo el cursor y respeta los límites', () => {
    const vp = { x: 0, y: 0, zoom: 1 }
    const anchor = { x: 200, y: 100 }
    const next = zoomAt(vp, 2, anchor)
    expect(screenToWorld(anchor, next)).toEqual(screenToWorld(anchor, vp))
    expect(zoomAt(vp, 99, anchor).zoom).toBe(2.5)
    expect(zoomAt(vp, 0.01, anchor).zoom).toBe(0.2)
  })

  it('snap ajusta a la cuadrícula y tolera valores inválidos', () => {
    expect(snap(29, 20)).toBe(20)
    expect(snap(31, 20)).toBe(40)
    expect(snap('x', 20)).toBe(0)
  })

  it('bezierPath sale horizontal del puerto derecho y entra por el izquierdo', () => {
    const { d, mid } = bezierPath({ x: 0, y: 0, side: 'right' }, { x: 200, y: 0, side: 'left' })
    expect(d).toBe('M 0 0 C 100 0, 100 0, 200 0')
    expect(mid).toEqual({ x: 100, y: 0 })
  })

  it('boundsOf y fitBounds encuadran el contenido', () => {
    const b = boundsOf([{ x: 0, y: 0, width: 100, height: 50 }, { x: 200, y: 100, width: 50, height: 50 }])
    expect(b).toEqual({ x: 0, y: 0, width: 250, height: 150 })
    expect(boundsOf([])).toBeNull()
    const vp = fitBounds(b, { width: 800, height: 600 })
    expect(vp.zoom).toBeGreaterThan(0)
    expect(fitBounds(b, { width: 0, height: 0 })).toEqual({ x: 0, y: 0, zoom: 1 })
  })
})