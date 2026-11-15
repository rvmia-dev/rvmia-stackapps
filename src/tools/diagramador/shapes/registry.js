// A05: registro único de figuras. Cada paleta (n8n, UML, ER, nube, físico, HVAC)
// registra sus definiciones aquí; el lienzo, el inspector y el exportador solo
// consultan el registro (nunca importan una paleta directamente).

const shapes = new Map()
const palettes = new Map()

/**
 * @param {{ id: string, name: string }} palette
 * @param {Array<object>} definitions
 */
export function registerPalette(palette, definitions) {
  if (!palette?.id || !Array.isArray(definitions)) {
    console.error('[SHAPES] registerPalette recibió datos inválidos:', palette)
    return
  }
  palettes.set(palette.id, { ...palette, types: definitions.map((d) => d.type) })
  for (const def of definitions) {
    if (!def?.type) {
      console.error('[SHAPES] Definición sin "type" en la paleta', palette.id, def)
      continue
    }
    if (shapes.has(def.type)) console.warn('[SHAPES] Tipo duplicado, se reemplaza:', def.type)
    shapes.set(def.type, Object.freeze({ ...def, palette: palette.id }))
  }
}

export function getShape(type) {
  return shapes.get(type) || null
}

export function listPalettes() {
  return [...palettes.values()].map((p) => ({ ...p, shapes: p.types.map((t) => shapes.get(t)).filter(Boolean) }))
}

/** Solo para pruebas. */
export function __resetRegistry() {
  shapes.clear()
  palettes.clear()
}