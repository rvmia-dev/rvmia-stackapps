// VD/A02: la figura Pantalla queda registrada y se crea con sus datos por defecto.
import { describe, expect, it } from 'vitest'
import '@diagramador/shapes/index.js'
import { createNode } from '@diagramador/core/model/diagram.js'
import { getShape } from '@diagramador/shapes/registry.js'
import { getIcon, ICONS } from '@diagramador/shapes/icons.js'

describe('figura Pantalla (n8n.screen)', () => {
  it('está registrada con puertos laterales, superior e inferior', () => {
    const shape = getShape('n8n.screen')
    expect(shape?.name).toBe('Pantalla')
    expect(shape.ports.map((p) => p.id)).toEqual(['in', 'in-top', 'out', 'out-bottom'])
  })

  it('crea el nodo con el icono de pantalla', () => {
    const node = createNode('n8n.screen', { x: 10, y: 20 })
    expect(node.data.label).toBe('Pantalla')
    expect(getIcon(node.data.icon)).toBe(ICONS.screen.component)
  })
})
