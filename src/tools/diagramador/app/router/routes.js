export const ROUTES = Object.freeze({
  diagramas: { path: '/diagramas', label: 'Diagramas' },
})

export const DEFAULT_ROUTE = ROUTES.diagramas

export function parseHash(hash = '') {
  const limpio = String(hash || '').replace(/^#/, '')
  const [path = '', search = ''] = limpio.split('?')
  const conocida = Object.values(ROUTES).find((route) => route.path === path)
  return { path: conocida ? conocida.path : DEFAULT_ROUTE.path, query: new URLSearchParams(search) }
}

export function buildHash(path, query) {
  const qs = query ? new URLSearchParams(query).toString() : ''
  return `#${path}${qs ? `?${qs}` : ''}`
}

export const routeLabel = (path) => Object.values(ROUTES).find((route) => route.path === path)?.label || 'App'
