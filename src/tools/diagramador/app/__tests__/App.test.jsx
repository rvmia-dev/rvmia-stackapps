import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import App from '@diagramador/app/App.jsx'
import { APP_NAME } from '@diagramador/config/constants.js'


describe('App', () => {
  it('muestra el título, el lienzo y el diagrama de ejemplo', () => {
    const { container } = render(<App />)
    expect(screen.getByRole('heading', { level: 1, name: APP_NAME })).toBeInTheDocument()
    expect(screen.getByRole('application', { name: 'Lienzo del diagrama' })).toBeInTheDocument()
    expect(container.querySelectorAll('[data-node-id]').length).toBeGreaterThan(0)
  })

  it('no recibe diagramas desde el diseñador de vistas', () => {
    const { container } = render(<App initialDiagram={{ nodes: [] }} />)
    expect(container.querySelectorAll('[data-node-id]').length).toBeGreaterThan(0)
  })

  it('los estilos y el tema quedan dentro de .df-tool', () => {
    const { container } = render(<App />)
    const root = container.querySelector('.df-tool')
    expect(root).not.toBeNull()
    expect(root.style.getPropertyValue('--df-color-canvas')).not.toBe('')
  })
})
