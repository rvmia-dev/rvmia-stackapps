// A05: campos reutilizables del inspector (esquema declarativo por figura).
import { CATEGORY_OPTIONS } from './categories.js'
import { ICON_OPTIONS } from './icons.js'

export const FIELD = Object.freeze({
  label: { name: 'label', type: 'text', label: 'Nombre', maxLength: 40 },
  subtitle: { name: 'subtitle', type: 'text', label: 'Subtítulo (acción)', maxLength: 40 },
  icon: { name: 'icon', type: 'select', label: 'Icono', options: ICON_OPTIONS },
  category: { name: 'category', type: 'select', label: 'Categoría (color)', options: CATEGORY_OPTIONS },
  description: { name: 'description', type: 'textarea', label: 'Descripción (tooltip)', maxLength: 500 },
  trueLabel: { name: 'trueLabel', type: 'text', label: 'Etiqueta salida 1', maxLength: 12 },
  falseLabel: { name: 'falseLabel', type: 'text', label: 'Etiqueta salida 2', maxLength: 12 },
  role: { name: 'role', type: 'text', label: 'Rol (Model, Memory, Tools)', maxLength: 16 },
  modelName: { name: 'modelName', type: 'text', label: 'Modelo / versión', maxLength: 80 },
  temperature: { name: 'temperature', type: 'text', label: 'Temperatura (0–2)', maxLength: 8 },
  endpoint: { name: 'endpoint', type: 'text', label: 'Endpoint lógico', maxLength: 120 },
  ifcEntity: { name: 'ifcEntity', type: 'text', label: 'Clase IFC', maxLength: 64 },
  elementId: { name: 'elementId', type: 'text', label: 'Id de elemento', maxLength: 64 },
  level: { name: 'level', type: 'text', label: 'Nivel / planta', maxLength: 64 },
  typeMark: { name: 'typeMark', type: 'text', label: 'Marca de tipo', maxLength: 64 },
  material: { name: 'material', type: 'text', label: 'Material principal', maxLength: 80 },
  system: { name: 'system', type: 'text', label: 'Sistema / circuito', maxLength: 80 },
  phase: { name: 'phase', type: 'text', label: 'Fase de obra', maxLength: 64 },
  assetTag: { name: 'assetTag', type: 'text', label: 'Código de activo', maxLength: 64 },
})

export const BASE_FIELDS = [FIELD.label, FIELD.subtitle, FIELD.icon, FIELD.category, FIELD.description]
