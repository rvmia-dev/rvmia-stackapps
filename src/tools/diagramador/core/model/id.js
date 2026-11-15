// A02: generador de identificadores únicos para nodos y conexiones.

let counter = 0

/**
 * @param {string} prefix  ej. 'node', 'edge'
 * @returns {string}       ej. 'node_lq3k9x_1a2b'
 */
export function createId(prefix = 'id') {
  counter = (counter + 1) % 1_000_000
  const time = Date.now().toString(36)
  const random = Math.random().toString(36).slice(2, 6)
  return `${prefix}_${time}${counter.toString(36)}_${random}`
}