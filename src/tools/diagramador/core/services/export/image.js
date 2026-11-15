// IE/A01: conversión a PNG en el navegador (SVG → canvas → PNG). Sin librerías.

const cargarImagen = (url) =>
  new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('El navegador no pudo dibujar la imagen'))
    img.src = url
  })

/**
 * Dibuja un SVG (texto) en un canvas y devuelve un PNG.
 * @param {string} svg      documento SVG completo (con xmlns)
 * @param {{ width: number, height: number, scale?: number, background?: string }} opciones
 * @returns {Promise<Blob>}
 */
export async function svgAPng(svg, { width, height, scale = 2, background } = {}) {
  const w = Math.max(1, Math.round(width))
  const h = Math.max(1, Math.round(height))
  // Límite práctico de los navegadores para un canvas (~16 000 px por lado).
  const escala = Math.max(0.25, Math.min(scale, 16000 / w, 16000 / h))
  // data: URL (no blob:): con <foreignObject> Chrome marca el canvas como "contaminado" si la imagen
  // viene de un blob: y no deja exportarlo.
  const url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
  const img = await cargarImagen(url)
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(w * escala)
  canvas.height = Math.round(h * escala)
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('El navegador no permite dibujar en canvas')
  if (background) {
    ctx.fillStyle = background
    ctx.fillRect(0, 0, canvas.width, canvas.height)
  }
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
  return new Promise((resolve, reject) => {
    try {
      canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('No se pudo generar el PNG'))), 'image/png')
    } catch (error) {
      console.error('[EXPORTAR › PNG] El navegador bloqueó la exportación del canvas:', error)
      reject(new Error('Este navegador no permite generar la imagen. Probá con PDF o HTML.'))
    }
  })
}

/**
 * HTML (con su CSS) → PNG usando <foreignObject>. El HTML no debe tener recursos externos.
 * @returns {Promise<Blob>}
 */
export function htmlAPng(html, css, { width, height, scale = 2, background } = {}) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
<foreignObject x="0" y="0" width="100%" height="100%">
<div xmlns="http://www.w3.org/1999/xhtml"><style>${css}</style>${html}</div>
</foreignObject>
</svg>`
  return svgAPng(svg, { width, height, scale, background })
}
