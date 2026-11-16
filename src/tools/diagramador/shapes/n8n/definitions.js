// A05: figuras de la paleta n8n (según la skill diagramas-flujo-estilo-n8n).
// VD/A02: + figura 'n8n.screen' (Pantalla) para el Diseñador de vistas: cada Pantalla genera una vista
// y los nodos de lógica conectados después de ella (hasta la siguiente Pantalla) construyen su contenido.
// variant: 'square' | 'pill' | 'wide' | 'circle'  →  lo dibuja features/editor/components/NodeView.jsx
import { NODE_SIZE } from '@diagramador/config/constants.js'
import { BASE_FIELDS, FIELD } from '../fields.js'

const IN = { id: 'in', side: 'left', kind: 'in', role: 'main' }
const IN_TOP = { id: 'in-top', side: 'top', kind: 'in', role: 'main' }
const OUT = { id: 'out', side: 'right', kind: 'out', role: 'main' }
const OUT_BOTTOM = { id: 'out-bottom', side: 'bottom', kind: 'out', role: 'main' }
const OUT_BOTTOM_AGENT = { ...OUT_BOTTOM, offset: 0.96 }

export const N8N_PALETTE = { id: 'n8n', name: 'Flujo n8n' }

export const N8N_SHAPES = [
  {
    type: 'n8n.trigger',
    name: 'Disparador',
    variant: 'pill',
    size: NODE_SIZE.standard,
    ports: [IN_TOP, OUT, OUT_BOTTOM],
    defaults: { label: 'Disparador', subtitle: 'on: evento', icon: 'webhook', category: 'trigger', description: '' },
    fields: BASE_FIELDS,
  },
  {
    type: 'n8n.action',
    name: 'Acción',
    variant: 'square',
    size: NODE_SIZE.standard,
    ports: [IN, IN_TOP, OUT, OUT_BOTTOM],
    defaults: { label: 'Acción', subtitle: 'run: tarea', icon: 'settings', category: 'integration', description: '' },
    fields: BASE_FIELDS,
  },
  {
    type: 'n8n.decision',
    name: 'Decisión',
    variant: 'square',
    size: NODE_SIZE.standard,
    ports: [
      IN, IN_TOP,
      { id: 'true', side: 'right', kind: 'out', role: 'main', offset: 0.3, labelField: 'trueLabel' },
      { id: 'false', side: 'right', kind: 'out', role: 'main', offset: 0.7, labelField: 'falseLabel' },
      OUT_BOTTOM,
    ],
    defaults: {
      label: 'Decisión', subtitle: 'if: condición', icon: 'branch', category: 'logic', description: '',
      trueLabel: 'true', falseLabel: 'false',
    },
    fields: [...BASE_FIELDS, FIELD.trueLabel, FIELD.falseLabel],
  },
  {
    type: 'n8n.multibranch',
    name: 'Decisión múltiple',
    variant: 'diamond',
    size: { width: 180, height: 120 },
    ports: [IN, IN_TOP, ...Array.from({ length: 8 }, (_, i) => ({ id: 'branch' + (i + 1), side: 'right', kind: 'out', role: 'main', offset: (i + 1) / 9, labelField: 'branch' + (i + 1) + 'Label' })), OUT_BOTTOM],
    defaults: { label: 'Decisión múltiple', subtitle: 'elige una ruta', icon: 'branch', category: 'logic', description: '', ...Object.fromEntries(Array.from({ length: 8 }, (_, i) => ['branch' + (i + 1) + 'Label', ''])) },
    fields: [...BASE_FIELDS, ...Array.from({ length: 8 }, (_, i) => ({ name: 'branch' + (i + 1) + 'Label', type: 'text', label: 'Salida ' + (i + 1), maxLength: 24 }))],
  },
  {
    // VD/A02: nueva figura. No cambia las demás.
    type: 'n8n.screen',
    name: 'Pantalla',
    variant: 'square',
    size: NODE_SIZE.standard,
    ports: [IN, IN_TOP, OUT, OUT_BOTTOM],
    defaults: { label: 'Pantalla', subtitle: 'vista: listado', icon: 'screen', category: 'neutral', description: '' },
    fields: BASE_FIELDS,
  },
  {
    type: 'n8n.alert',
    name: 'Alerta',
    variant: 'square',
    size: NODE_SIZE.standard,
    ports: [IN, IN_TOP, OUT, OUT_BOTTOM],
    defaults: { label: 'Alerta', subtitle: 'notify: equipo', icon: 'bell', category: 'alert', description: '' },
    fields: BASE_FIELDS,
  },
]

// IE/A02: figuras geométricas específicas para importar el flujo histórico de RVMIA.
export const RVMIA_PALETTE = { id: 'RVMIA', name: 'Flujo RVMIA' }
const BASIC_PORTS = [IN, IN_TOP, OUT, OUT_BOTTOM]
export const RVMIA_SHAPES = [
  { type: 'RVMIA.circle', name: 'Actividad circular RVMIA', variant: 'circle', size: { width: 112, height: 112 }, ports: BASIC_PORTS, defaults: { label: 'Actividad', subtitle: '', icon: 'workflow', category: 'neutral', description: '' }, fields: BASE_FIELDS },
  { type: 'RVMIA.card', name: 'Tarjeta RVMIA', variant: 'square', size: { width: 240, height: 130 }, ports: BASIC_PORTS, defaults: { label: 'Proceso', subtitle: '', icon: 'settings', category: 'integration', description: '' }, fields: BASE_FIELDS },
  { type: 'RVMIA.lane', name: 'Bandeja RVMIA', variant: 'parallelogram', size: { width: 250, height: 60 }, ports: BASIC_PORTS, defaults: { label: 'Bandeja', subtitle: '', icon: 'table', category: 'neutral', description: '' }, fields: BASE_FIELDS },
  { type: 'RVMIA.pill', name: 'Acción terminal RVMIA', variant: 'pill', size: { width: 220, height: 56 }, ports: BASIC_PORTS, defaults: { label: 'Acción', subtitle: '', icon: 'check', category: 'neutral', description: '' }, fields: BASE_FIELDS },
  { type: 'RVMIA.note', name: 'Nota RVMIA', variant: 'wide', size: { width: 240, height: 112 }, ports: BASIC_PORTS, defaults: { label: 'Nota', subtitle: '', icon: 'file', category: 'neutral', description: '' }, fields: BASE_FIELDS },
]




