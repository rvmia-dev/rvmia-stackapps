// VD/A04: contrato único entre el Diseñador de vistas y la herramienta de flujos.
import { describe, expect, it, vi } from 'vitest'
import { cleanPatchData, createDesignerLink, isDiagram, LINK_MSG } from '../designerLink.js'

describe('designerLink', () => {
  it('limpia los datos del cambio: solo textos permitidos y recortados', () => {
    expect(cleanPatchData({ label: 'x'.repeat(60), icon: 'bot' }, 'node')).toEqual({ label: 'x'.repeat(40) })
    expect(cleanPatchData({ subtitle: 'a' }, 'edge')).toBeNull()
    expect(cleanPatchData(null)).toBeNull()
  })

  it('reconoce un diagrama mínimo', () => {
    expect(isDiagram({ nodes: [], edges: [] })).toBe(true)
    expect(isDiagram({ nodes: [] })).toBe(false)
  })

  it('entrega diagramas al diseñador y comandos a la herramienta', () => {
    const link = createDesignerLink()
    const onDiagram = vi.fn()
    const onCommand = vi.fn()
    const off = link.onDiagram(onDiagram)
    expect(link.sendPatch({ target: 'node', id: 'n1', data: { label: 'A' } })).toBe(false) // sin herramienta
    link.onCommand(onCommand)
    expect(link.toolConnected()).toBe(true)
    expect(link.sendPatch({ target: 'node', id: 'n1', data: { label: 'A' } })).toBe(true)
    expect(onCommand).toHaveBeenCalledWith({ type: LINK_MSG.PATCH, target: 'node', id: 'n1', data: { label: 'A' } })
    link.publishDiagram({ nodes: [], edges: [] })
    expect(onDiagram).toHaveBeenCalledTimes(1)
    off()
    link.publishDiagram({ nodes: [], edges: [] })
    expect(onDiagram).toHaveBeenCalledTimes(1)
  })

  it('un oyente que falla no corta a los demás', () => {
    const link = createDesignerLink()
    const ok = vi.fn()
    vi.spyOn(console, 'error').mockImplementation(() => {})
    link.onDiagram(() => { throw new Error('x') })
    link.onDiagram(ok)
    link.publishDiagram({ nodes: [], edges: [] })
    expect(ok).toHaveBeenCalled()
    vi.restoreAllMocks()
  })
})
