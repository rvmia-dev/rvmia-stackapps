// IE/A01: importar un diagrama desde Excel (hojas "Diagrama", "Nodos" y "Conexiones", las mismas que
// exporta exportarExcel). Función pura: recibe el libro ya leído (leerLibro) y devuelve el diagrama
// validado + la lista de filas descartadas con su motivo.
import { createDiagram, createNode, sanitizeDiagram } from '@diagramador/core/model/diagram.js'
import { createId } from '@diagramador/core/model/id.js'
import { getPort, isValidConnection } from '@diagramador/core/model/ports.js'
import { CATEGORIES } from '@diagramador/shapes/categories.js'
import { ICONS } from '@diagramador/shapes/icons.js'
import { listPalettes } from '@diagramador/shapes/registry.js'
import { canonicalDiagramNodeType } from '../../../../../model/diagramCompatibility.js'

const ID_RX = /^[A-Za-z0-9_-]{1,80}$/
const SI = new Set(['si', 'sí', 'true', '1', 'x', 'yes'])
const corto = (v, max) => String(v ?? '').trim().slice(0, max)
const numero = (v) => (Number.isFinite(Number(v)) ? Math.round(Number(v)) : null)

/** Acepta el tipo técnico ("n8n.action") o el nombre de la figura ("Acción"). */
function resolverTipo(valor, figura) {
  const tipos = listPalettes().flatMap((p) => p.shapes)
  const buscar = (t) => {
    const texto = String(t ?? '').trim().toLowerCase()
      return texto ? tipos.find((s) => s.type.toLowerCase() === canonicalDiagramNodeType(texto).toLowerCase() || s.type.toLowerCase() === texto || s.name.toLowerCase() === texto) : null
  }
  return buscar(valor) || buscar(figura)
}

/**
 * @param {Record<string, Array<object>>} libro  resultado de leerLibro (hojas y encabezados normalizados)
 * @returns {{ diagram, errores: Array<{ hoja, fila, motivo }> }}
 */
export function diagramaDesdeLibro(libro) {
  const errores = []
  const filasNodos = Array.isArray(libro?.nodos) ? libro.nodos : null
  if (!filasNodos) {
    return { diagram: null, errores: [{ hoja: 'Nodos', fila: '—', motivo: 'El Excel no tiene la hoja "Nodos" (usá la plantilla o un archivo exportado)' }] }
  }
  const idsVistos = new Set()
  const mapaIds = new Map() // id del Excel → id final
  const nodes = []

  filasNodos.forEach((f, i) => {
    const shape = resolverTipo(f.tipo, f.figura)
    if (!shape) {
      errores.push({ hoja: 'Nodos', fila: f._fila, motivo: `Tipo de nodo desconocido: "${f.tipo || f.figura || ''}"` })
      return
    }
    const x = numero(f.x)
    const y = numero(f.y)
    const posicion = { x: x ?? (i % 6) * 160, y: y ?? Math.floor(i / 6) * 160 }
    const data = {}
    if (f.nombre) data.label = corto(f.nombre, 40)
    if (f.subtitulo) data.subtitle = corto(f.subtitulo, 40)
    if (f.icono && ICONS[String(f.icono).trim()]) data.icon = String(f.icono).trim()
    if (f.categoria && CATEGORIES[String(f.categoria).trim()]) data.category = String(f.categoria).trim()
    if (f.descripcion) data.description = corto(f.descripcion, 500)
    if (f.salida1) data.trueLabel = corto(f.salida1, 12)
    if (f.salida2) data.falseLabel = corto(f.salida2, 12)
    const node = createNode(shape.type, posicion, data)
    const idExcel = String(f.id ?? '').trim()
    if (idExcel && ID_RX.test(idExcel) && !idsVistos.has(idExcel)) node.id = idExcel
    else if (idExcel && idsVistos.has(idExcel)) errores.push({ hoja: 'Nodos', fila: f._fila, motivo: `Id repetido "${idExcel}": se le asignó uno nuevo` })
    idsVistos.add(node.id)
    if (idExcel) mapaIds.set(idExcel, node.id)
    nodes.push(node)
  })

  const base = createDiagram({ nodes })
  const edges = []
  ;(Array.isArray(libro.conexiones) ? libro.conexiones : []).forEach((f) => {
    const source = mapaIds.get(String(f.origen ?? '').trim())
    const target = mapaIds.get(String(f.destino ?? '').trim())
    if (!source || !target) {
      errores.push({ hoja: 'Conexiones', fila: f._fila, motivo: 'Origen o destino no existe en la hoja "Nodos"' })
      return
    }
    const nodoOrigen = nodes.find((n) => n.id === source)
    const nodoDestino = nodes.find((n) => n.id === target)
    const sourcePort = String(f.puertoorigen || 'out').trim()
    const targetPort = String(f.puertodestino || (getPort(nodoDestino, 'in') ? 'in' : 'aux')).trim()
    const conn = { source, sourcePort, target, targetPort }
    if (!getPort(nodoOrigen, sourcePort) || !getPort(nodoDestino, targetPort) || !isValidConnection({ ...base, edges }, conn)) {
      errores.push({ hoja: 'Conexiones', fila: f._fila, motivo: `Conexión no válida (${sourcePort} → ${targetPort}) o repetida` })
      return
    }
    const dashed = f.punteada !== undefined && f.punteada !== '' ? SI.has(String(f.punteada).trim().toLowerCase()) : getPort(nodoOrigen, sourcePort).role === 'aux'
    const idExcel = String(f.id ?? '').trim()
    const lineStyle = ['solid', 'dashed', 'dotted', 'dashdot'].includes(String(f.estilo || '').trim()) ? String(f.estilo).trim() : undefined
    const arrow = ['none', 'end', 'both'].includes(String(f.flecha || '').trim()) ? String(f.flecha).trim() : undefined
    const color = /^#[0-9a-f]{6}$/i.test(String(f.color || '').trim()) ? String(f.color).trim() : undefined
    const strokeWidth = Number(f.grosor)
    edges.push({ id: idExcel && ID_RX.test(idExcel) && !edges.some((e) => e.id === idExcel) ? idExcel : createId('edge'), ...conn, data: { label: corto(f.etiqueta, 24), dashed, ...(lineStyle ? { lineStyle } : {}), ...(arrow ? { arrow } : {}), ...(color ? { color } : {}), ...(Number.isFinite(strokeWidth) && strokeWidth >= 1 && strokeWidth <= 5 ? { strokeWidth } : {}) } })
  })

  const nombre = corto(libro.diagrama?.[0]?.nombre, 80) || 'Diagrama importado'
  return { diagram: sanitizeDiagram({ ...base, name: nombre, edges }), errores }
}

/** Libro de ejemplo para la plantilla de importación. */
export const PLANTILLA = Object.freeze({
  nodos: [
    { id: 'inicio', tipo: 'n8n.trigger', figura: 'Disparador', x: 0, y: 100, nombre: 'Nueva solicitud', subtitulo: 'on: formulario', icono: 'webhook', categoria: 'trigger', descripcion: 'Llega una solicitud' },
    { id: 'revisar', tipo: 'n8n.decision', figura: 'Decisión', x: 160, y: 100, nombre: '¿Aprobada?', subtitulo: 'if: monto', icono: 'branch', categoria: 'logic', descripcion: '', salida1: 'Sí', salida2: 'No' },
    { id: 'guardar', tipo: 'n8n.action', figura: 'Acción', x: 340, y: 40, nombre: 'Guardar', subtitulo: 'insert: orden', icono: 'database', categoria: 'integration', descripcion: '' },
    { id: 'avisar', tipo: 'n8n.alert', figura: 'Alerta', x: 340, y: 180, nombre: 'Avisar', subtitulo: 'send: correo', icono: 'mail', categoria: 'alert', descripcion: '' },
  ],
  conexiones: [
    { id: 'c1', origen: 'inicio', puertoorigen: 'out', destino: 'revisar', puertodestino: 'in', etiqueta: '', punteada: 'No' },
    { id: 'c2', origen: 'revisar', puertoorigen: 'true', destino: 'guardar', puertodestino: 'in', etiqueta: '', punteada: 'No' },
    { id: 'c3', origen: 'revisar', puertoorigen: 'false', destino: 'avisar', puertodestino: 'in', etiqueta: '', punteada: 'No' },
  ],
})
