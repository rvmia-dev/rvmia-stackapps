import { afterEach, describe, expect, it, vi } from 'vitest'
import { applyTheme, themeToCss, themeToVariables } from '@diagramador/config/themeCss.js'
import { theme } from '@diagramador/config/theme.js'

describe('themeCss', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('aplana los tokens en variables --df-* en kebab-case', () => {
    const vars = themeToVariables(theme)
    expect(vars['--df-color-canvas']).toBe('#f4f7f9')
    expect(vars['--df-color-node-border']).toBe('#cbd5e1')
    expect(vars['--df-accent-trigger']).toBe('#c68a2b')
    expect(vars['--df-radius-node']).toBe('12px')
  })

  it('genera un bloque CSS :root', () => {
    const css = themeToCss(theme)
    expect(css.startsWith(':root {')).toBe(true)
    expect(css).toContain('--df-color-edge: #64748b;')
  })

  it('aplica las variables sobre un elemento', () => {
    const el = document.createElement('div')
    expect(applyTheme(el, theme)).toBe(true)
    expect(el.style.getPropertyValue('--df-accent-logic')).toBe('#67955a')
  })

  it('reporta con console.error un tema inválido sin lanzar', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(themeToVariables(null)).toEqual({})
    expect(spy).toHaveBeenCalled()
  })

  it('reporta con console.error un elemento inválido sin lanzar', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(applyTheme(null, theme)).toBe(false)
    expect(spy).toHaveBeenCalled()
  })
})


