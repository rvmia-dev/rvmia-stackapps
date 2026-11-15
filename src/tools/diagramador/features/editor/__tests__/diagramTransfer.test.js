// IE/A01: exportar e importar el diagrama (Excel de ida y vuelta, SVG/HTML autocontenidos, errores).
import { describe, expect, it } from 'vitest'
import { leerLibro } from '@diagramador/core/services/export/excel.js'
import { createSampleDiagram } from '@diagramador/core/model/sampleDiagram.js'
import { createDiagram } from '@diagramador/core/model/diagram.js'
import { exportarExcel, exportarHtml } from '../export/diagramExport.js'
import { diagramaDesdeLibro, PLANTILLA } from '../export/diagramImport.js'
import { construirSvg } from '../export/diagramSvg.js'

const aFile = async ({ blob, nombre }) => new File([await blob.arrayBuffer()], nombre, { type: blob.type })

describe('exportar / importar diagrama', () => {
  it('Excel de ida y vuelta conserva nodos, posiciones, datos y conexiones', async () => {
    const original = createSampleDiagram()
    const { diagram, errores } = diagramaDesdeLibro(await leerLibro(await aFile(await exportarExcel(original))))
    expect(errores).toEqual([])
    expect(diagram.name).toBe(original.name)
    expect(diagram.nodes.map((n) => [n.id, n.type, n.position, n.data.label])).toEqual(original.nodes.map((n) => [n.id, n.type, n.position, n.data.label]))
    expect(diagram.edges.map((e) => [e.source, e.sourcePort, e.target, e.targetPort, e.data.dashed])).toEqual(
      original.edges.map((e) => [e.source, e.sourcePort, e.target, e.targetPort, e.data.dashed]),
    )
  })

  it('la plantilla se importa sin errores (acepta nombres de figura y Sí/No)', () => {
    const { diagram, errores } = diagramaDesdeLibro({ diagrama: [{ nombre: 'Plantilla' }], ...PLANTILLA })
    expect(errores).toEqual([])
    expect(diagram.nodes).toHaveLength(4)
    expect(diagram.edges).toHaveLength(3)
    const conFigura = diagramaDesdeLibro({ nodos: [{ _fila: 2, figura: 'Acción', nombre: 'Solo figura' }] })
    expect(conFigura.diagram.nodes[0].type).toBe('n8n.action')
  })

  it('reporta filas inválidas sin romper el resto', () => {
    const { diagram, errores } = diagramaDesdeLibro({
      nodos: [
        { _fila: 2, id: 'a', tipo: 'n8n.action', x: 0, y: 0 },
        { _fila: 3, id: 'b', tipo: 'no.existe' },
        { _fila: 4, id: 'a', tipo: 'n8n.action' },
      ],
      conexiones: [
        { _fila: 2, origen: 'a', destino: 'zzz' },
        { _fila: 3, origen: 'a', puertoorigen: 'out', destino: 'a', puertodestino: 'in' },
      ],
    })
    expect(diagram.nodes).toHaveLength(2)
    expect(errores.map((e) => `${e.hoja}:${e.fila}`)).toEqual(['Nodos:3', 'Nodos:4', 'Conexiones:2', 'Conexiones:3'])
    expect(diagramaDesdeLibro({}).errores[0].motivo).toMatch(/hoja "Nodos"/)
  })

  it('SVG y HTML autocontenidos: misma escena, estilos y visor embebidos, sin recursos externos', async () => {
    const d = createSampleDiagram()
    const { svg, width, height } = await construirSvg(d)
    expect(width).toBeGreaterThan(0)
    expect(height).toBeGreaterThan(0)
    expect(svg).toContain('df-node__body')
    expect(svg).toContain('--df-color-canvas')
    const html = await (await exportarHtml(d)).blob.text()
    expect(html).toContain('<script>')
    expect(html).toContain('id="df-data"')
    expect(html.match(/(?:src|href)=["']https?:/g)).toBeNull()
    await expect(construirSvg(createDiagram())).rejects.toThrow(/vacío/)
  })
})
