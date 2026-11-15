// VD/A04: contrato ÚNICO entre el Diseñador de vistas (app) y la herramienta Diagramador de flujos.
// Antes (VD/A01–A03) eran dos apps y se hablaban por iframe + postMessage, con las constantes copiadas
// en los dos proyectos. Ahora la herramienta vive dentro del diseñador y el enlace es un canal en memoria:
// mismos mensajes y mismas reglas, sin iframe, sin orígenes y sin copias del contrato.
//
//   Herramienta → Diseñador : publishDiagram(diagrama)          (cada cambio, con espera corta)
//   Diseñador → Herramienta : sendPatch({ target, id, data })   (textos editados en el diseño)
//                             requestDiagram()                  (pedir el diagrama actual)

export const LINK_MSG = Object.freeze({
  DIAGRAM: 'RVMIA-flow:diagram',
  REQUEST: 'RVMIA-flow:request',
  PATCH: 'RVMIA-flow:patch',
})

/** Textos que el diseñador puede cambiar en el diagrama, con su largo máximo. */
export const PATCHABLE_FIELDS = Object.freeze({
  node: Object.freeze({ label: 40, subtitle: 40, description: 500, trueLabel: 12, falseLabel: 12 }),
  edge: Object.freeze({ label: 40 }),
})

/** Diagrama mínimamente válido (lo demás lo toleran sanitizeDiagram y flowToViews). */
export const isDiagram = (d) => Boolean(d && typeof d === 'object' && Array.isArray(d.nodes) && Array.isArray(d.edges))

/** Deja solo los campos permitidos, como texto y recortados. null si no queda nada válido. */
export function cleanPatchData(data, target = 'node') {
  const allowed = PATCHABLE_FIELDS[target === 'edge' ? 'edge' : 'node']
  if (!data || typeof data !== 'object') return null
  const out = {}
  for (const [key, max] of Object.entries(allowed)) {
    if (typeof data[key] === 'string') out[key] = data[key].slice(0, max)
  }
  return Object.keys(out).length ? out : null
}

/** Llama a cada oyente protegiendo al resto si uno falla. */
function emit(listeners, message, tag) {
  for (const fn of [...listeners]) {
    try {
      fn(message)
    } catch (error) {
      console.error(`[ENLACE DISEÑO-FLUJO › ${tag}]`, error)
    }
  }
}

/**
 * Crea el canal. Lo crea el diseñador (una vez) y se lo pasa a la herramienta.
 * @returns {{
 *   publishDiagram(diagram: object): void,
 *   onDiagram(fn: (diagram: object) => void): () => void,
 *   sendPatch(patch: { target: 'node'|'edge', id: string, data: object }): boolean,
 *   requestDiagram(): boolean,
 *   onCommand(fn: (message: { type: string }) => void): () => void,
 *   toolConnected(): boolean,
 * }}
 */
export function createDesignerLink() {
  const toDesigner = new Set()
  const toTool = new Set()
  const subscribe = (set) => (fn) => {
    if (typeof fn !== 'function') return () => {}
    set.add(fn)
    return () => set.delete(fn)
  }
  return {
    publishDiagram(diagram) {
      if (!isDiagram(diagram)) {
        console.error('[ENLACE DISEÑO-FLUJO › PUBLICAR] Diagrama con formato inválido', diagram)
        return
      }
      emit(toDesigner, diagram, 'DIAGRAMA')
    },
    onDiagram: subscribe(toDesigner),
    sendPatch(patch) {
      if (!patch || typeof patch.id !== 'string') return false
      emit(toTool, { type: LINK_MSG.PATCH, target: patch.target, id: patch.id, data: patch.data }, 'CAMBIO')
      return toTool.size > 0
    },
    requestDiagram() {
      emit(toTool, { type: LINK_MSG.REQUEST }, 'SOLICITUD')
      return toTool.size > 0
    },
    onCommand: subscribe(toTool),
    toolConnected: () => toTool.size > 0,
  }
}

