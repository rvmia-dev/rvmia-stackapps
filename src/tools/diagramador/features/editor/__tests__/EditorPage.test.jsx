import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { createDiagram } from '@diagramador/core/model/diagram.js'
import EditorProvider from '@diagramador/core/store/EditorProvider.jsx'
import EditorPage from '@diagramador/features/editor/pages/EditorPage.jsx'

const renderEditor = (diagram = createDiagram()) =>
  render(
    <EditorProvider initialDiagram={diagram}>
      <EditorPage />
    </EditorProvider>,
  )

const nodeCount = (container) => container.querySelectorAll('[data-node-id]').length

describe('EditorPage', () => {
  it('agrega un nodo desde la paleta, lo edita en el inspector y deshace', () => {
    const { container } = renderEditor()
    expect(nodeCount(container)).toBe(0)

    const palette = screen.getByRole('complementary', { name: 'Nodos' })
    fireEvent.click(within(palette).getByTitle('Agregar Acción'))
    expect(nodeCount(container)).toBe(1)

    const name = screen.getByLabelText('Nombre')
    fireEvent.focus(name)
    fireEvent.change(name, { target: { value: 'Crear orden' } })
    expect(container.querySelector('.df-node__label').textContent).toBe('Crear orden')

    fireEvent.click(screen.getByLabelText('Deshacer (Ctrl+Z)'))
    expect(container.querySelector('.df-node__label').textContent).toBe('Acción')

    fireEvent.click(screen.getByLabelText('Deshacer (Ctrl+Z)'))
    expect(nodeCount(container)).toBe(0)
  })

  it('el botón "+" de una salida libre agrega un nodo conectado', () => {
    const { container } = renderEditor()
    fireEvent.click(within(screen.getByRole('complementary', { name: 'Nodos' })).getByTitle('Agregar Disparador'))
    const plus = container.querySelector('[data-plus]')
    fireEvent.pointerDown(plus, { button: 0, pointerId: 1, clientX: 10, clientY: 10 })
    fireEvent.pointerUp(plus, { button: 0, pointerId: 1, clientX: 10, clientY: 10 })
    expect(nodeCount(container)).toBe(2)
    expect(container.querySelectorAll('[data-edge-id]')).toHaveLength(1)
  })

  it('Supr elimina la selección', () => {
    const { container } = renderEditor()
    fireEvent.click(within(screen.getByRole('complementary', { name: 'Nodos' })).getByTitle('Agregar Decisión'))
    expect(nodeCount(container)).toBe(1)
    fireEvent.keyDown(window, { key: 'Delete' })
    expect(nodeCount(container)).toBe(0)
  })
})