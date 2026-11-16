// Diagrama de ejemplo con figuras generales disponibles en la paleta.
import { createDiagram, createEdge, createNode } from './diagram.js'

export function createSampleDiagram() {
  const trigger = createNode('n8n.trigger', { x: 0, y: 120 }, { label: 'Nueva solicitud', subtitle: 'on: formulario' })
  const validate = createNode('n8n.action', { x: 160, y: 120 }, { label: 'Validar solicitud', subtitle: 'run: reglas', icon: 'filter', category: 'logic' })
  const decision = createNode('n8n.decision', { x: 340, y: 120 }, { label: '¿Aprobada?', subtitle: 'if: requisitos' })
  const agent = createNode('ai.agent', { x: 560, y: 20 }, { label: 'Analizar solicitud' })
  const notify = createNode('n8n.alert', { x: 560, y: 280 }, { label: 'Informar resultado', subtitle: 'send: correo', icon: 'mail' })
  const save = createNode('n8n.action', { x: 840, y: 20 }, { label: 'Registrar solicitud', subtitle: 'guardar datos', icon: 'database' })
  const model = createNode('ai.model', { x: 520, y: 150 }, { label: 'Modelo de evaluación' })
  const memory = createNode('ai.memory', { x: 600, y: 150 }, { label: 'Contexto' })
  const tool = createNode('ai.tool', { x: 680, y: 150 }, { label: 'Consultar reglas' })
  const nodes = [trigger, validate, decision, agent, notify, save, model, memory, tool].filter(Boolean)
  const link = (source, sourcePort, target, targetPort) => source && target
    ? createEdge({ source: source.id, sourcePort, target: target.id, targetPort })
    : null
  const auxLink = (source, sourcePort, target) => source && target
    ? createEdge({ source: source.id, sourcePort, target: target.id, targetPort: 'aux', role: 'aux' })
    : null
  const edges = [
    link(trigger, 'out', validate, 'in'),
    link(validate, 'out', decision, 'in'),
    link(decision, 'true', agent, 'in'),
    link(decision, 'false', notify, 'in'),
    link(agent, 'out', save, 'in'),
    auxLink(agent, 'model', model),
    auxLink(agent, 'memory', memory),
    auxLink(agent, 'tools', tool),
  ].filter(Boolean)

  return createDiagram({ name: 'Ejemplo: arquitectura IA para solicitudes', nodes, edges })
}
