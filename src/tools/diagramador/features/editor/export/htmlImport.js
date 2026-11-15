// IE/A02: importar HTML editable sin ejecutar scripts del archivo externo.
import { sanitizeDiagram } from '@diagramador/core/model/diagram.js'

export function diagramaDesdeHtml(texto) {
  const doc = new DOMParser().parseFromString(String(texto || ''), 'text/html')
  const payload = doc.getElementById('df-import-data') || doc.getElementById('stack-apps-data')
  if (!payload) throw new Error('El HTML no contiene un diagrama editable del Diseñador de vistas.')
  const raw = JSON.parse(payload.textContent || '{}')
  const diagram = sanitizeDiagram(raw)
  if (!diagram.nodes.length) throw new Error('El HTML no contiene nodos importables.')
  return diagram
}
