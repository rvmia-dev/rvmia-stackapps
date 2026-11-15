// IE/A01: SVG autocontenido del diagrama. Reutiliza la MISMA escena del editor (views/scene) en modo
// solo lectura, con scene.css y los tokens del tema embebidos: el archivo se ve igual que el lienzo.
import { createElement } from 'react'
import { GRID } from '@diagramador/config/constants.js'
import { theme } from '@diagramador/config/theme.js'
import { themeToCss } from '@diagramador/config/themeCss.js'
import { diagramBounds } from '@diagramador/core/model/operations.js'
import { getShape } from '@diagramador/shapes/registry.js'
import DiagramScene from '@diagramador/views/scene/DiagramScene.jsx'
import sceneCss from '@diagramador/views/scene/scene.css?raw'

export const PADDING = 48

/** Nodos que realmente se dibujan (mismo orden que DiagramScene → sirve para la ficha del HTML). */
export const nodosDibujables = (diagram) => (Array.isArray(diagram?.nodes) ? diagram.nodes : []).filter((n) => getShape(n.type))

/**
 * @returns {Promise<{ svg: string, width: number, height: number, viewBox: number[] }>}
 * Lanza Error si el diagrama está vacío.
 */
export async function construirSvg(diagram, { padding = PADDING, fondo = true, id = 'df-svg' } = {}) {
  const bounds = diagramBounds(diagram)
  if (!bounds) throw new Error('El diagrama está vacío: agregá al menos un nodo antes de exportar')
  const { renderToStaticMarkup } = await import('react-dom/server')
  const width = Math.ceil(bounds.width + padding * 2)
  const height = Math.ceil(bounds.height + padding * 2)
  const viewBox = [Math.floor(bounds.x - padding), Math.floor(bounds.y - padding), width, height]
  const escena = renderToStaticMarkup(createElement(DiagramScene, { diagram, readOnly: true }))
  const step = GRID.size
  const fondoSvg = fondo
    ? `<defs><pattern id="df-export-grid" width="${step}" height="${step}" patternUnits="userSpaceOnUse"><circle cx="${step / 2}" cy="${step / 2}" r="1" fill="${theme.color.gridDot}"/></pattern></defs>
<rect x="${viewBox[0]}" y="${viewBox[1]}" width="${width}" height="${height}" fill="${theme.color.canvas}"/>
<rect x="${viewBox[0]}" y="${viewBox[1]}" width="${width}" height="${height}" fill="url(#df-export-grid)"/>`
    : ''
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" id="${id}" width="${width}" height="${height}" viewBox="${viewBox.join(' ')}" preserveAspectRatio="xMidYMid meet" role="img">
<style>${themeToCss(theme, ':root, svg')}
${sceneCss}</style>
${fondoSvg}
${escena}
</svg>`
  return { svg, width, height, viewBox }
}
