// VD/A01 → VD/A04: puente con el Diseñador de vistas RVMIA (sincronización bidireccional en tiempo real).
//   Flujo → Diseño: publica el diagrama cada vez que cambia (espera corta para no saturar al arrastrar).
//   Diseño → Flujo: recibe los textos editados en el diseñador (nombres, subtítulos, campos de la
//                   descripción, etiquetas de salida y de conexión) y los aplica al diagrama.
// VD/A04 (original → nuevo): antes era un iframe que hablaba por postMessage con validación de origen;
// ahora la herramienta vive dentro del diseñador y usa el canal en memoria `link` (designerLink.js).
// Sin `link` (pruebas o uso aislado) no hace nada.
import { useEffect, useRef } from 'react'
import { actions } from '@diagramador/core/store/actions.js'
import { useEditorDispatch, useEditorState } from '@diagramador/core/store/useEditor.js'
import { cleanPatchData, LINK_MSG } from './designerLink.js'

const DEBOUNCE_MS = 120
/** Ediciones seguidas dentro de esta ventana forman un solo paso de deshacer. */
const TYPING_WINDOW_MS = 1000

export default function ViewDesignerBridge({ link = null }) {
  const { present: diagram } = useEditorState()
  const dispatch = useEditorDispatch()
  const latest = useRef(diagram)
  latest.current = diagram
  const lastPatchAt = useRef(0)

  // Flujo → Diseño
  useEffect(() => {
    if (!link) return undefined
    const t = setTimeout(() => {
      try {
        link.publishDiagram(latest.current)
      } catch (error) {
        console.error('[PUENTE VISTAS › ENVIAR]', error)
      }
    }, DEBOUNCE_MS)
    return () => clearTimeout(t)
  }, [diagram, link])

  // Diseño → Flujo (y solicitud del diagrama actual)
  useEffect(() => {
    if (!link) return undefined
    return link.onCommand((msg) => {
      if (msg?.type === LINK_MSG.REQUEST) {
        link.publishDiagram(latest.current)
        return
      }
      if (msg?.type !== LINK_MSG.PATCH || typeof msg.id !== 'string') return
      try {
        const isEdge = msg.target === 'edge'
        const list = isEdge ? latest.current.edges : latest.current.nodes
        if (!list.some((x) => x.id === msg.id)) return
        const data = cleanPatchData(msg.data, isEdge ? 'edge' : 'node')
        if (!data) return
        // Escritura continua: un punto de historial al empezar y luego cambios transitorios
        const now = Date.now()
        const typing = now - lastPatchAt.current < TYPING_WINDOW_MS
        lastPatchAt.current = now
        if (!typing) dispatch(actions.checkpoint())
        dispatch(isEdge ? actions.updateEdgeData(msg.id, data, true) : actions.updateNodeData(msg.id, data, true))
      } catch (error) {
        console.error('[PUENTE VISTAS › RECIBIR CAMBIO]', error)
      }
    })
  }, [link, dispatch])

  return null
}

