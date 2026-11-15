// A05: diagrama de ejemplo que se carga al abrir el editor vacío.
import { createDiagram, createEdge, createNode } from './diagram.js'

export function createSampleDiagram() {
  const trigger = createNode('n8n.trigger', { x: 0, y: 120 }, { label: 'Nueva solicitud', subtitle: 'on: webhook' })
  const validate = createNode('n8n.action', { x: 160, y: 120 }, { label: 'Validar', subtitle: 'run: reglas', icon: 'filter', category: 'logic' })
  const decision = createNode('n8n.decision', { x: 320, y: 120 }, { label: '¿Aprobada?', subtitle: 'if: monto' })
  const agent = createNode('n8n.agent', { x: 500, y: 20 }, { label: 'Agente compras', subtitle: 'tools agent' })
  const notify = createNode('n8n.alert', { x: 500, y: 300 }, { label: 'Notificar', subtitle: 'send: correo', icon: 'mail' })
  const save = createNode('n8n.action', { x: 800, y: 20 }, { label: 'Guardar', subtitle: 'insert: orden', icon: 'database' })
  const model = createNode('n8n.tool', { x: 504, y: 150 }, { label: 'Modelo', icon: 'brain' })
  const memory = createNode('n8n.tool', { x: 574, y: 150 }, { label: 'Memoria', icon: 'memory' })
  const tools = createNode('n8n.tool', { x: 644, y: 150 }, { label: 'ERP', icon: 'database', category: 'integration' })

  const link = (s, sp, t, tp, role = 'main') => createEdge({ source: s.id, sourcePort: sp, target: t.id, targetPort: tp, role })

  return createDiagram({
    name: 'Ejemplo: aprobación de compras',
    nodes: [trigger, validate, decision, agent, notify, save, model, memory, tools],
    edges: [
      link(trigger, 'out', validate, 'in'),
      link(validate, 'out', decision, 'in'),
      link(decision, 'true', agent, 'in'),
      link(decision, 'false', notify, 'in'),
      link(agent, 'out', save, 'in'),
      link(agent, 'model', model, 'aux', 'aux'),
      link(agent, 'memory', memory, 'aux', 'aux'),
      link(agent, 'tools', tools, 'aux', 'aux'),
    ],
  })
}