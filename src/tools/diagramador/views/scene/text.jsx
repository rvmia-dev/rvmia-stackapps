// A03: utilidades de texto para SVG (el SVG no corta texto solo).

/** Corta el texto con "…" si supera `max` caracteres. */
export function truncate(text, max = 20) {
  const value = String(text ?? '')
  return value.length > max ? `${value.slice(0, Math.max(1, max - 1))}…` : value
}