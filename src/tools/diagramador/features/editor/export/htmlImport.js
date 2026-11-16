// IE/A02: importar HTML editable sin ejecutar scripts del archivo externo.
import { sanitizeDiagram } from '@diagramador/core/model/diagram.js'
import { isStackInterchange } from '../../../../../services/viewDiagramAdapter.js'
import { migrateDiagramNodeTypes } from '../../../../../model/diagramCompatibility.js'

export function diagramaDesdeHtml(texto) {
  const doc = new DOMParser().parseFromString(String(texto || ''), 'text/html')
  const payload = doc.getElementById('df-import-data') || doc.getElementById('stack-apps-data')
  if (!payload) throw new Error('El HTML no contiene un diagrama editable del Diseñador de vistas.')
  const imported = JSON.parse(payload.textContent || '{}')
  if (imported?.format && !isStackInterchange(imported) && payload.id === 'stack-apps-data') {
    throw new Error('El HTML pertenece a un formato de intercambio no compatible.')
  }
  const raw = imported?.diagram || imported
  const diagram = sanitizeDiagram(migrateDiagramNodeTypes(raw))
  if (!diagram.nodes.length) throw new Error('El HTML no contiene nodos importables.')
  return diagram
}
