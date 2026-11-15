// IE/A01: PDF en el navegador con jsPDF (se carga solo al exportar).
// Dos usos: (1) una imagen ajustada a la página (diagramas) y (2) un informe de texto con tabla
// (listados), con saltos de página, encabezado repetido y texto seleccionable.

const cargarJsPDF = async () => {
  const modulo = await import('jspdf')
  return modulo.jsPDF || modulo.default
}

const MARGEN = 12 // mm

/** PDF horizontal u vertical (según la forma de la imagen) con título y la imagen centrada. */
export async function pdfDesdeImagen({ titulo, subtitulo = '', dataUrl, width, height }) {
  const JsPDF = await cargarJsPDF()
  const horizontal = width >= height
  const doc = new JsPDF({ orientation: horizontal ? 'landscape' : 'portrait', unit: 'mm', format: 'a4' })
  const pw = doc.internal.pageSize.getWidth()
  const ph = doc.internal.pageSize.getHeight()
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(14)
  doc.text(String(titulo || ''), MARGEN, MARGEN + 2)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.setTextColor(110)
  if (subtitulo) doc.text(String(subtitulo), MARGEN, MARGEN + 8)
  const top = MARGEN + 12
  const maxW = pw - MARGEN * 2
  const maxH = ph - top - MARGEN
  const escala = Math.min(maxW / width, maxH / height)
  const w = width * escala
  const h = height * escala
  doc.addImage(dataUrl, 'PNG', MARGEN + (maxW - w) / 2, top + (maxH - h) / 2, w, h, undefined, 'FAST')
  return doc.output('blob')
}

/**
 * Informe con tabla.
 * @param {{ titulo, subtitulo?, columnas: [{ header, key, width }], filas: [obj], resumen?: string[] }} datos
 *   width de columna en mm; la suma se ajusta al ancho útil.
 */
export async function pdfTabla({ titulo, subtitulo = '', columnas, filas, resumen = [] }) {
  const JsPDF = await cargarJsPDF()
  const doc = new JsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' })
  const pw = doc.internal.pageSize.getWidth()
  const ph = doc.internal.pageSize.getHeight()
  const util = pw - MARGEN * 2
  const total = columnas.reduce((s, c) => s + (c.width || 20), 0)
  const anchos = columnas.map((c) => ((c.width || 20) / total) * util)
  const LINEA = 4
  let y = MARGEN

  const encabezado = () => {
    doc.setFillColor(42, 42, 48)
    doc.rect(MARGEN, y, util, 7, 'F')
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(8)
    doc.setTextColor(255)
    let x = MARGEN
    columnas.forEach((c, i) => {
      doc.text(String(c.header), x + 1.5, y + 4.8)
      x += anchos[i]
    })
    y += 7
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(30)
  }

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(14)
  doc.text(String(titulo || ''), MARGEN, y + 4)
  y += 8
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.setTextColor(110)
  if (subtitulo) {
    doc.text(String(subtitulo), MARGEN, y + 2)
    y += 6
  }
  resumen.forEach((linea) => {
    doc.text(String(linea), MARGEN, y + 2)
    y += 5
  })
  y += 2
  encabezado()

  doc.setFontSize(8)
  filas.forEach((fila, idx) => {
    const celdas = columnas.map((c, i) => doc.splitTextToSize(String(fila[c.key] ?? ''), anchos[i] - 3))
    const alto = Math.max(...celdas.map((l) => l.length)) * LINEA + 2.5
    if (y + alto > ph - MARGEN) {
      doc.addPage()
      y = MARGEN
      encabezado()
      doc.setFontSize(8)
    }
    if (idx % 2 === 0) {
      doc.setFillColor(244, 245, 248)
      doc.rect(MARGEN, y, util, alto, 'F')
    }
    let x = MARGEN
    celdas.forEach((lineas, i) => {
      doc.text(lineas, x + 1.5, y + 4)
      x += anchos[i]
    })
    y += alto
  })

  const paginas = doc.getNumberOfPages()
  for (let p = 1; p <= paginas; p += 1) {
    doc.setPage(p)
    doc.setFontSize(7)
    doc.setTextColor(140)
    doc.text(`Página ${p} de ${paginas}`, pw - MARGEN, ph - 5, { align: 'right' })
  }
  return doc.output('blob')
}
