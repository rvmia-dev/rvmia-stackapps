// A01: constantes globales de la app (medidas del lienzo, zoom, almacenamiento, breakpoints).

export const APP_NAME = 'Diagramador de flujos'

export const GRID = Object.freeze({
  size: 20,
  dotRadius: 1,
})

export const ZOOM = Object.freeze({
  min: 0.2,
  max: 2.5,
  step: 0.1,
  initial: 1,
})

export const NODE_SIZE = Object.freeze({
  standard: Object.freeze({ width: 64, height: 64 }),
  main: Object.freeze({ width: 200, height: 64 }),
  sub: Object.freeze({ width: 52, height: 52 }),
  portRadius: 6,
  minSpacing: 90,
})

export const BREAKPOINTS = Object.freeze({
  mobile: 768,
  tablet: 1024,
})

export const STORAGE = Object.freeze({
  prefix: 'diagramador-flujos',
  version: 1,
})