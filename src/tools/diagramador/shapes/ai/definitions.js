import { defineShape } from '../common.js'
import { NODE_SIZE } from '@diagramador/config/constants.js'

// Elementos genéricos para representar arquitecturas de inteligencia artificial.
// Se mantienen independientes de proveedores y productos comerciales.
export const AI_PALETTE = { id: 'ai', name: 'Arquitectura de IA' }

const AGENT_PORTS = [
  { id: 'in', side: 'left', kind: 'in', role: 'main' },
  { id: 'in-top', side: 'top', kind: 'in', role: 'main' },
  { id: 'out', side: 'right', kind: 'out', role: 'main' },
  { id: 'out-bottom', side: 'bottom', kind: 'out', role: 'main', offset: 0.96 },
  { id: 'model', side: 'bottom', kind: 'out', role: 'aux', offset: 0.15, label: 'Modelo' },
  { id: 'memory', side: 'bottom', kind: 'out', role: 'aux', offset: 0.5, label: 'Memoria' },
  { id: 'tools', side: 'bottom', kind: 'out', role: 'aux', offset: 0.85, label: 'Herramientas' },
]
const TOOL_PORTS = [
  { id: 'in', side: 'left', kind: 'in', role: 'main' },
  { id: 'in-top', side: 'top', kind: 'in', role: 'main', offset: 0.25 },
  { id: 'aux', side: 'top', kind: 'in', role: 'aux', offset: 0.75 },
  { id: 'out', side: 'right', kind: 'out', role: 'main' },
  { id: 'out-bottom', side: 'bottom', kind: 'out', role: 'main' },
]

export const AI_SHAPES = [
  defineShape('ai.agent', 'Agente IA', { variant: 'wide', size: NODE_SIZE.main, ports: AGENT_PORTS, icon: 'workflow', category: 'ai', subtitle: 'Orquesta modelos y herramientas' }),
  defineShape('ai.tool', 'Herramienta IA', { variant: 'circle', size: NODE_SIZE.sub, ports: TOOL_PORTS, icon: 'wrench', category: 'ai', subtitle: 'Función conectada al agente' }),
  defineShape('ai.model', 'Modelo', { ports: TOOL_PORTS, icon: 'cpu', category: 'ai', subtitle: 'Inferencia o generación' }),
  defineShape('ai.prompt', 'Prompt', { icon: 'file', category: 'ai', subtitle: 'Instrucciones de entrada' }),
  defineShape('ai.embedding', 'Embeddings', { icon: 'binary', category: 'ai', subtitle: 'Representación vectorial' }),
  defineShape('ai.vector-store', 'Base vectorial', { variant: 'cylinder', icon: 'database', category: 'ai', subtitle: 'Índice semántico' }),
  defineShape('ai.rag', 'Recuperación RAG', { icon: 'search', category: 'ai', subtitle: 'Búsqueda y contexto' }),
  defineShape('ai.memory', 'Memoria', { variant: 'cylinder', ports: TOOL_PORTS, icon: 'database', category: 'ai', subtitle: 'Estado y contexto' }),
  defineShape('ai.vision', 'Visión', { icon: 'scan', category: 'ai', subtitle: 'Procesamiento visual' }),
  defineShape('ai.classifier', 'Clasificador', { variant: 'diamond', icon: 'branch', category: 'ai', subtitle: 'Clasificación de entrada' }),
  defineShape('ai.evaluation', 'Evaluación', { icon: 'activity', category: 'ai', subtitle: 'Métricas y calidad' }),
  defineShape('ai.dataset', 'Conjunto de datos', { variant: 'cylinder', icon: 'table', category: 'ai', subtitle: 'Datos de entrenamiento' }),
]
