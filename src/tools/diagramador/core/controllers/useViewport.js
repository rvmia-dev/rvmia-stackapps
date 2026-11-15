// A03: controlador del viewport (zoom, desplazamiento, encuadre). Rueda = desplazar,
// Ctrl/⌘ + rueda (o pellizco del trackpad) = zoom al cursor.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ZOOM } from '@diagramador/config/constants.js'
import { fitBounds, screenToWorld, zoomAt } from '@diagramador/core/model/geometry.js'

const LIMITS = { min: ZOOM.min, max: ZOOM.max }

export function useViewport(containerRef) {
  const [viewport, setViewport] = useState({ x: 0, y: 0, zoom: ZOOM.initial })
  const [size, setSize] = useState({ width: 0, height: 0 })
  const viewportRef = useRef(viewport)
  useLayoutEffect(() => {
    viewportRef.current = viewport
  }, [viewport])

  // Tamaño del contenedor (responsive)
  useEffect(() => {
    const el = containerRef.current
    if (!el) return undefined
    const measure = () => {
      const rect = el.getBoundingClientRect()
      setSize({ width: rect.width, height: rect.height })
    }
    measure()
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', measure)
      return () => window.removeEventListener('resize', measure)
    }
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [containerRef])

  /** Punto de pantalla relativo al contenedor. */
  const toLocal = useCallback(
    (clientX, clientY) => {
      const rect = containerRef.current?.getBoundingClientRect?.() || { left: 0, top: 0 }
      return { x: clientX - rect.left, y: clientY - rect.top }
    },
    [containerRef],
  )

  const toWorld = useCallback((clientX, clientY) => screenToWorld(toLocal(clientX, clientY), viewportRef.current), [toLocal])

  // Rueda: listener nativo con passive:false para poder bloquear el scroll de la página
  useEffect(() => {
    const el = containerRef.current
    if (!el) return undefined
    const onWheel = (event) => {
      try {
        event.preventDefault()
        if (event.ctrlKey || event.metaKey) {
          const factor = Math.exp(-event.deltaY * 0.0015)
          setViewport((v) => zoomAt(v, v.zoom * factor, toLocal(event.clientX, event.clientY), LIMITS))
        } else {
          const dx = event.shiftKey ? event.deltaY : event.deltaX
          const dy = event.shiftKey ? 0 : event.deltaY
          setViewport((v) => ({ ...v, x: v.x - dx, y: v.y - dy }))
        }
      } catch (error) {
        console.error('[CANVAS › VIEWPORT] Falló el zoom/desplazamiento con la rueda:', error)
      }
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [containerRef, toLocal])

  const center = useCallback(() => ({ x: size.width / 2, y: size.height / 2 }), [size])

  const zoomBy = useCallback((factor) => setViewport((v) => zoomAt(v, v.zoom * factor, center(), LIMITS)), [center])
  const zoomTo = useCallback((zoom, anchor) => setViewport((v) => zoomAt(v, zoom, anchor || center(), LIMITS)), [center])
  const panBy = useCallback((dx, dy) => setViewport((v) => ({ ...v, x: v.x + dx, y: v.y + dy })), [])
  const fitTo = useCallback((bounds) => setViewport(fitBounds(bounds, size, 48, LIMITS)), [size])

  /** Centro visible en coordenadas del mundo (para agregar nodos desde la paleta). */
  const visibleCenterWorld = useCallback(() => screenToWorld(center(), viewportRef.current), [center])

  return { viewport, setViewport, viewportRef, size, toLocal, toWorld, zoomBy, zoomTo, panBy, fitTo, visibleCenterWorld }
}