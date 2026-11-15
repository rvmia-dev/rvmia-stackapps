// IE/A01: exportar el diagrama a PNG, PDF, HTML interactivo (CSS/JS embebidos) y Excel.
// Cada función devuelve { blob, nombre }; la descarga la hace el controlador.
import { theme } from '@diagramador/config/theme.js'
import { themeToCss } from '@diagramador/config/themeCss.js'
import { blobADataUrl, nombreArchivo, textoABlob } from '@diagramador/core/services/export/download.js'
import { crearLibro } from '@diagramador/core/services/export/excel.js'
import { documentoHtml, escapeHtml, jsonParaScript } from '@diagramador/core/services/export/htmlDocument.js'
import { svgAPng } from '@diagramador/core/services/export/image.js'
import { pdfDesdeImagen } from '@diagramador/core/services/export/pdf.js'
import { getShape } from '@diagramador/shapes/registry.js'
import { construirSvg, nodosDibujables } from './diagramSvg.js'
import { COLUMNAS_CONEXIONES, COLUMNAS_DIAGRAMA, COLUMNAS_NODOS } from './diagramExcelSchema.js'
import { VIEWER_CSS, VIEWER_JS } from './viewerAssets.js'
import { jsonBlob } from './localDiagramFile.js'

const resumen = (d) => `${d.nodes.length} nodos · ${d.edges.length} conexiones · ${new Date().toLocaleString('es-CO')}`

export async function exportarPng(diagram) {
  const { svg, width, height } = await construirSvg(diagram)
  const blob = await svgAPng(svg, { width, height, scale: 2, background: theme.color.canvas })
  return { blob, nombre: nombreArchivo(diagram.name, 'png') }
}

export async function exportarPdf(diagram) {
  const { svg, width, height } = await construirSvg(diagram)
  const png = await svgAPng(svg, { width, height, scale: 2, background: theme.color.canvas })
  const blob = await pdfDesdeImagen({ titulo: diagram.name, subtitulo: resumen(diagram), dataUrl: await blobADataUrl(png), width, height })
  return { blob, nombre: nombreArchivo(diagram.name, 'pdf') }
}

/** Datos de la ficha de cada nodo (nombre, tipo, descripción, de dónde recibe y a dónde envía). */
function datosVisor(diagram) {
  const nodos = nodosDibujables(diagram)
  const nombre = new Map(nodos.map((n) => [n.id, n.data?.label || getShape(n.type)?.name || n.id]))
  return {
    nodos: nodos.map((n) => ({
      nombre: nombre.get(n.id),
      tipo: getShape(n.type)?.name || n.type,
      subtitulo: n.data?.subtitle || '',
      descripcion: n.data?.description || '',
      entradas: diagram.edges.filter((e) => e.target === n.id).map((e) => nombre.get(e.source)).filter(Boolean),
      salidas: diagram.edges.filter((e) => e.source === n.id).map((e) => nombre.get(e.target)).filter(Boolean),
    })),
  }
}

export async function exportarHtml(diagram) {
  const { svg } = await construirSvg(diagram, { id: 'df-svg' })
  const body = `<div class="v-shell">
<header class="v-head">
  <h1 class="v-title">${escapeHtml(diagram.name)}</h1>
  <span class="v-meta">${escapeHtml(resumen(diagram))}</span>
  <div class="v-tools" role="toolbar" aria-label="Zoom">
    <button type="button" id="df-out" title="Alejar (-)" aria-label="Alejar">−</button>
    <button type="button" id="df-in" title="Acercar (+)" aria-label="Acercar">+</button>
    <button type="button" id="df-fit" title="Encuadrar (0)" aria-label="Encuadrar">⤢</button>
  </div>
</header>
<main class="v-stage" id="df-stage" aria-label="Diagrama">
${svg}
<aside class="v-card" id="df-card" hidden aria-live="polite"></aside>
<div class="v-hint">Rueda o pellizco: zoom · Arrastrar: mover · Clic en un nodo: ficha</div>
</main>
</div>
<script type="application/json" id="df-data">${jsonParaScript(datosVisor(diagram))}</script>
<script type="application/json" id="df-import-data">${jsonParaScript(diagram)}</script>`
  const html = documentoHtml({ titulo: diagram.name, css: `${themeToCss(theme)}\n${VIEWER_CSS}`, body, script: VIEWER_JS })
  return { blob: textoABlob(html, 'text/html;charset=utf-8'), nombre: nombreArchivo(diagram.name, 'html') }
}

export async function exportarExcel(diagram) {
  const nodos = diagram.nodes.map((n) => ({
    id: n.id,
    tipo: n.type,
    figura: getShape(n.type)?.name || '',
    x: n.position.x,
    y: n.position.y,
    nombre: n.data?.label || '',
    subtitulo: n.data?.subtitle || '',
    icono: n.data?.icon || '',
    categoria: n.data?.category || '',
    descripcion: n.data?.description || '',
    salida1: n.data?.trueLabel || '',
    salida2: n.data?.falseLabel || '',
  }))
  const conexiones = diagram.edges.map((e) => ({
    id: e.id,
    origen: e.source,
    puertoorigen: e.sourcePort,
    destino: e.target,
    puertodestino: e.targetPort,
    etiqueta: e.data?.label || '',
    punteada: e.data?.dashed ? 'Sí' : 'No',
    estilo: e.data?.lineStyle || (e.data?.dashed ? 'dashed' : 'solid'),
    flecha: e.data?.arrow || (e.data?.dashed ? 'none' : 'end'),
    color: e.data?.color || '',
    grosor: e.data?.strokeWidth || 1.75,
  }))
  const blob = await crearLibro([
    { nombre: 'Diagrama', columnas: COLUMNAS_DIAGRAMA, filas: [{ nombre: diagram.name, version: diagram.version, nodos: nodos.length, conexiones: conexiones.length, exportado: new Date().toISOString() }] },
    { nombre: 'Nodos', columnas: COLUMNAS_NODOS, filas: nodos },
    { nombre: 'Conexiones', columnas: COLUMNAS_CONEXIONES, filas: conexiones },
  ])
  return { blob, nombre: nombreArchivo(diagram.name, 'xlsx') }
}

export async function exportarJson(diagram) { return { blob: jsonBlob(diagram), nombre: nombreArchivo(diagram.name, 'json') } }

export const EXPORTADORES = Object.freeze({ json: exportarJson, png: exportarPng, pdf: exportarPdf, html: exportarHtml, excel: exportarExcel })

/** Plantilla de importación: ejemplo + hoja "Ayuda" con los valores permitidos. */
export async function exportarPlantillaExcel() {
  const { PLANTILLA } = await import('./diagramImport.js')
  const { listPalettes } = await import('@diagramador/shapes/registry.js')
  const { ICON_OPTIONS } = await import('@diagramador/shapes/icons.js')
  const { CATEGORY_OPTIONS } = await import('@diagramador/shapes/categories.js')
  const tipos = listPalettes().flatMap((p) => p.shapes.map((s) => ({ campo: 'Tipo', valor: s.type, significado: `${s.name} (puertos: ${s.ports.map((pt) => pt.id).join(', ')})` })))
  const ayuda = [
    ...tipos,
    ...ICON_OPTIONS.map((o) => ({ campo: 'Icono', valor: o.value, significado: o.label })),
    ...CATEGORY_OPTIONS.map((o) => ({ campo: 'Categoría', valor: o.value, significado: o.label })),
    { campo: 'Punteada', valor: 'Sí / No', significado: 'Conexión secundaria (modelo, memoria, herramientas)' },
  ]
  const blob = await crearLibro([
    { nombre: 'Diagrama', columnas: COLUMNAS_DIAGRAMA, filas: [{ nombre: 'Mi diagrama', version: 1, nodos: PLANTILLA.nodos.length, conexiones: PLANTILLA.conexiones.length, exportado: '' }] },
    { nombre: 'Nodos', columnas: COLUMNAS_NODOS, filas: PLANTILLA.nodos },
    { nombre: 'Conexiones', columnas: COLUMNAS_CONEXIONES, filas: PLANTILLA.conexiones },
    { nombre: 'Ayuda', columnas: [{ header: 'Campo', key: 'campo', width: 14 }, { header: 'Valor', key: 'valor', width: 18 }, { header: 'Significado', key: 'significado', width: 60 }], filas: ayuda },
  ])
  return { blob, nombre: nombreArchivo('plantilla-diagrama', 'xlsx') }
}
