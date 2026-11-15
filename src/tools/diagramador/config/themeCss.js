// A01: convierte los tokens de theme.js en variables CSS (--df-*).
// Reutilizado por app/App.jsx (variables en .df-tool) y por el exportador HTML (A08).

import { theme as defaultTheme } from './theme.js'

const PREFIX = '--df'

const toKebab = (value) => String(value).replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`)

/**
 * Aplana los tokens: { color: { nodeBorder: '#8b8b95' } } → { '--df-color-node-border': '#8b8b95' }
 * @param {object} theme
 * @returns {Record<string, string>}
 */
export function themeToVariables(theme = defaultTheme) {
  const variables = {}
  if (!theme || typeof theme !== 'object') {
    console.error('[THEME] themeToVariables recibió un tema inválido:', theme)
    return variables
  }
  for (const [group, tokens] of Object.entries(theme)) {
    if (!tokens || typeof tokens !== 'object') continue
    for (const [name, value] of Object.entries(tokens)) {
      variables[`${PREFIX}-${toKebab(group)}-${toKebab(name)}`] = String(value)
    }
  }
  return variables
}

/**
 * Devuelve el bloque CSS ":root { --df-...: ...; }" (para el HTML exportado).
 * @param {object} theme
 * @param {string} selector
 */
export function themeToCss(theme = defaultTheme, selector = ':root') {
  const lines = Object.entries(themeToVariables(theme)).map(([k, v]) => `  ${k}: ${v};`)
  return `${selector} {\n${lines.join('\n')}\n}`
}

/**
 * Aplica las variables sobre un elemento del DOM (en la app: document.documentElement).
 * @param {HTMLElement} element
 * @param {object} theme
 * @returns {boolean} true si se aplicó
 */
export function applyTheme(element, theme = defaultTheme) {
  try {
    if (!element?.style) throw new Error('elemento sin propiedad style')
    for (const [k, v] of Object.entries(themeToVariables(theme))) {
      element.style.setProperty(k, v)
    }
    return true
  } catch (error) {
    console.error('[THEME] No se pudo aplicar el tema:', error)
    return false
  }
}