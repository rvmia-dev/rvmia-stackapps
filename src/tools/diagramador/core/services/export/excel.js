// IE/A01: lectura y escritura de Excel (.xlsx) con exceljs, cargado solo cuando se usa.
import { leerArrayBuffer } from './download.js'

export const XLSX_MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
export const MAX_FILAS_IMPORTAR = 5000

const cargarExcelJS = async () => {
  const modulo = await import('exceljs')
  return modulo.default || modulo
}

/**
 * Crea un libro. hojas: [{ nombre, columnas: [{ header, key, width }], filas: [obj], colorEncabezado? }]
 * @returns {Promise<Blob>}
 */
export async function crearLibro(hojas, { creador = 'Diagramador de flujos' } = {}) {
  const ExcelJS = await cargarExcelJS()
  const libro = new ExcelJS.Workbook()
  libro.creator = creador
  libro.created = new Date()
  for (const hoja of hojas) {
    const ws = libro.addWorksheet(String(hoja.nombre).slice(0, 31), { views: [{ state: 'frozen', ySplit: 1 }] })
    ws.columns = hoja.columnas.map((c) => ({ header: c.header, key: c.key, width: c.width || 16 }))
    for (const fila of hoja.filas) ws.addRow(fila)
    const encabezado = ws.getRow(1)
    encabezado.font = { bold: true, color: { argb: 'FFFFFFFF' } }
    encabezado.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: hoja.colorEncabezado || 'FF2A2A30' } }
    encabezado.alignment = { vertical: 'middle' }
    if (hoja.columnas.length) ws.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: hoja.columnas.length } }
    ws.eachRow((row, n) => {
      if (n > 1) row.alignment = { vertical: 'top', wrapText: true }
    })
  }
  const buffer = await libro.xlsx.writeBuffer()
  return new Blob([buffer], { type: XLSX_MIME })
}

const textoCelda = (valor) => {
  if (valor === null || valor === undefined) return ''
  if (valor instanceof Date) return valor
  if (typeof valor === 'object') {
    if (Array.isArray(valor.richText)) return valor.richText.map((t) => t.text).join('')
    if ('text' in valor) return String(valor.text ?? '')
    if ('result' in valor) return valor.result ?? ''
    return ''
  }
  return valor
}

/** Normaliza un encabezado: minúsculas, sin tildes ni espacios ("Fecha compromiso" → "fechacompromiso"). */
export const claveEncabezado = (texto) =>
  String(texto ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')

/**
 * Lee un .xlsx del usuario. Devuelve { [nombreHojaNormalizado]: [{ _fila, [claveEncabezado]: valor }] }.
 * Lanza Error con mensaje claro si el archivo no es un Excel válido o es demasiado grande.
 */
export async function leerLibro(file) {
  if (!file) throw new Error('Elegí un archivo de Excel (.xlsx)')
  if (!/\.xlsx$/i.test(file.name || '')) throw new Error('El archivo debe ser .xlsx (Excel 2007 o superior)')
  if (file.size > 10 * 1024 * 1024) throw new Error('El archivo supera 10 MB')
  const ExcelJS = await cargarExcelJS()
  const libro = new ExcelJS.Workbook()
  try {
    await libro.xlsx.load(await leerArrayBuffer(file))
  } catch (error) {
    console.error('[IMPORTAR › EXCEL] No se pudo abrir el libro:', error)
    throw new Error('No se pudo leer el Excel. ¿Está dañado o protegido con contraseña?')
  }
  const resultado = {}
  libro.eachSheet((ws) => {
    const claves = []
    ws.getRow(1).eachCell({ includeEmpty: true }, (cell, col) => {
      claves[col] = claveEncabezado(textoCelda(cell.value))
    })
    const filas = []
    ws.eachRow({ includeEmpty: false }, (row, n) => {
      if (n === 1) return
      if (filas.length >= MAX_FILAS_IMPORTAR) return
      const obj = { _fila: n }
      let conDatos = false
      row.eachCell({ includeEmpty: false }, (cell, col) => {
        const clave = claves[col]
        if (!clave) return
        const valor = textoCelda(cell.value)
        obj[clave] = typeof valor === 'string' ? valor.trim() : valor
        if (valor !== '' && valor !== null) conDatos = true
      })
      if (conDatos) filas.push(obj)
    })
    resultado[claveEncabezado(ws.name)] = filas
  })
  return resultado
}
