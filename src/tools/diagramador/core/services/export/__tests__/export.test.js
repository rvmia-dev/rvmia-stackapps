// IE/A01: utilidades de exportación (HTML seguro, nombres de archivo) y Excel de ida y vuelta.
import { describe, expect, it } from 'vitest'
import { nombreArchivo } from '../download.js'
import { crearLibro, leerLibro } from '../excel.js'
import { documentoHtml, escapeHtml, jsonParaScript } from '../htmlDocument.js'

describe('exportación', () => {
  it('escapa HTML y protege el JSON embebido en <script>', () => {
    expect(escapeHtml('<b a="1">&\'</b>')).toBe('&lt;b a=&quot;1&quot;&gt;&amp;&#39;&lt;/b&gt;')
    expect(jsonParaScript({ t: '</script><script>alert(1)</script>' })).not.toContain('</script>')
    const html = documentoHtml({ titulo: 'A <b>', body: '<p>x</p>', css: 'p{}', script: 'var a=1' })
    expect(html).toContain('<title>A &lt;b&gt;</title>')
    expect(html).toContain('<script>\nvar a=1\n</script>')
  })

  it('nombre de archivo seguro con fecha', () => {
    expect(nombreArchivo('Aprobación de compras / v2', 'png', new Date(2026, 10, 10, 9, 5))).toBe('Aprobacion-de-compras-v2_2026-11-10_09-05.png')
    expect(nombreArchivo('', 'xlsx', new Date(2026, 0, 1, 0, 0))).toBe('archivo_2026-01-01_00-00.xlsx')
  })

  it('Excel: escribe y vuelve a leer con encabezados normalizados', async () => {
    const blob = await crearLibro([
      { nombre: 'Nodos', columnas: [{ header: 'Id', key: 'id' }, { header: 'Fecha compromiso', key: 'fecha' }], filas: [{ id: 'node_a', fecha: '2026-11-12' }, { id: '', fecha: '' }] },
    ])
    const file = new File([await blob.arrayBuffer()], 'prueba.xlsx', { type: blob.type })
    const libro = await leerLibro(file)
    expect(libro.nodos).toEqual([{ _fila: 2, id: 'node_a', fechacompromiso: '2026-11-12' }])
    await expect(leerLibro(new File(['x'], 'datos.csv'))).rejects.toThrow(/\.xlsx/)
  })
})
