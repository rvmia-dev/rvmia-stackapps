// Convierte tipos técnicos antiguos a sus equivalentes genéricos actuales.
// Solo se utiliza al leer archivos previos; la aplicación siempre trabaja con tipos ai.*.
const LEGACY_NODE_TYPES = Object.freeze({
  'n8n.agent': 'ai.agent',
  'n8n.tool': 'ai.tool',
})

export function canonicalDiagramNodeType(type) {
  return LEGACY_NODE_TYPES[type] || type
}

export function migrateDiagramNodeTypes(diagram) {
  if (!diagram || !Array.isArray(diagram.nodes)) return diagram
  let changed = false
  const nodes = diagram.nodes.map((node) => {
    const type = canonicalDiagramNodeType(node?.type)
    if (type === node?.type) return node
    changed = true
    return { ...node, type }
  })
  return changed ? { ...diagram, nodes } : diagram
}
