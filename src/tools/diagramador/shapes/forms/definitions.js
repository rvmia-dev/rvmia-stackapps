import { NODE_SIZE } from '@diagramador/config/constants.js'
import { BASE_FIELDS, FIELD } from '../fields.js'
import { ENGINEERING_PORTS } from '../common.js'

export const FORMS_PALETTE = { id: 'forms', name: 'Formularios y datos' }

const DATA_TYPES = [
  { value: 'text', label: 'Texto' },
  { value: 'number', label: 'Número' },
  { value: 'currency', label: 'Moneda' },
  { value: 'date', label: 'Fecha' },
  { value: 'datetime', label: 'Fecha y hora' },
  { value: 'boolean', label: 'Sí / No' },
  { value: 'email', label: 'Correo electrónico' },
  { value: 'phone', label: 'Teléfono' },
  { value: 'select', label: 'Selección' },
  { value: 'file', label: 'Archivo' },
  { value: 'reference', label: 'Referencia a registro' },
]

const METHODS = [
  { value: '', label: 'Pendiente de definir' },
  ...['POST', 'PUT', 'PATCH'].map((value) => ({ value, label: value })),
]
const SOURCE_TYPES = [
  { value: 'input', label: 'Entrada del usuario' },
  { value: 'record', label: 'Registro actual' },
  { value: 'computed', label: 'Calculada' },
  { value: 'context', label: 'Contexto / sesión' },
]

const formFields = [
  ...BASE_FIELDS,
  { name: 'formName', type: 'text', label: 'Identificador del formulario', maxLength: 64 },
  { name: 'method', type: 'select', label: 'Método HTTP (se hereda de API REST conectada)', options: METHODS },
  { name: 'endpoint', type: 'text', label: 'Ruta (se hereda de API REST conectada)', maxLength: 160 },
]

const fieldFields = [
  ...BASE_FIELDS,
  { name: 'variableName', type: 'text', label: 'Variable / clave', maxLength: 64 },
  { name: 'dataType', type: 'select', label: 'Tipo de dato', options: DATA_TYPES },
  { name: 'required', type: 'checkbox', label: 'Campo obligatorio' },
  { name: 'placeholder', type: 'text', label: 'Texto de ayuda', maxLength: 100 },
  { name: 'defaultValue', type: 'text', label: 'Valor inicial', maxLength: 120 },
  { name: 'validation', type: 'textarea', label: 'Regla de validación', maxLength: 240 },
]

export const FORMS_SHAPES = [
  {
    type: 'forms.image', name: 'Imagen', variant: 'note', size: { width: 240, height: 160 }, ports: [],
    defaults: { label: 'Imagen pegada', subtitle: '', icon: 'file', category: 'neutral', description: '', imageData: '' },
    fields: [...BASE_FIELDS],
  },
  {
    type: 'forms.text-block', name: 'Texto / título', variant: 'text', size: { width: 320, height: 72 },
    ports: [],
    defaults: { label: 'Título', subtitle: '', icon: 'file', category: 'neutral', description: '', textContent: '', fontSize: 'title', fontWeight: 'bold', textAlign: 'left', textColor: '#e4e4ea' },
    fields: [...BASE_FIELDS,
      { name: 'textContent', type: 'textarea', label: 'Contenido', maxLength: 500 },
      { name: 'fontSize', type: 'select', label: 'Tamaño', options: [{ value: 'small', label: 'Pequeño' }, { value: 'body', label: 'Cuerpo' }, { value: 'large', label: 'Grande' }, { value: 'title', label: 'Título' }] },
      { name: 'fontWeight', type: 'select', label: 'Peso', options: [{ value: 'regular', label: 'Regular' }, { value: 'medium', label: 'Medio' }, { value: 'bold', label: 'Negrita' }] },
      { name: 'textAlign', type: 'select', label: 'Alineación', options: [{ value: 'left', label: 'Izquierda' }, { value: 'center', label: 'Centrada' }, { value: 'right', label: 'Derecha' }] },
      { name: 'textColor', type: 'select', label: 'Color de texto', options: [{ value: '#e4e4ea', label: 'Claro' }, { value: '#a8c7fa', label: 'Azul' }, { value: '#a7f3d0', label: 'Verde' }, { value: '#fcd34d', label: 'Ámbar' }, { value: '#fca5a5', label: 'Rojo suave' }] },
    ],
  },
  {
    type: 'forms.form', name: 'Formulario', variant: 'wide', size: NODE_SIZE.main,
    ports: ENGINEERING_PORTS,
    defaults: { label: 'Formulario', subtitle: 'captura y edición', icon: 'file', category: 'forms', description: '', formName: 'formulario', method: '', endpoint: '' },
    fields: formFields,
  },
  {
    type: 'forms.field', name: 'Campo de formulario', variant: 'square', size: NODE_SIZE.standard,
    ports: ENGINEERING_PORTS,
    defaults: { label: 'Campo', subtitle: 'text · opcional', icon: 'circleDot', category: 'forms', description: '', variableName: 'campo', dataType: 'text', required: false, placeholder: '', defaultValue: '', validation: '' },
    fields: fieldFields,
  },
  {
    type: 'forms.variable', name: 'Variable de datos', variant: 'circle', size: NODE_SIZE.standard,
    ports: ENGINEERING_PORTS,
    defaults: { label: 'Variable', subtitle: 'entrada del usuario', icon: 'binary', category: 'forms', description: '', variableName: 'variable', dataType: 'text', sourceType: 'input', example: '' },
    fields: [...BASE_FIELDS,
      { name: 'variableName', type: 'text', label: 'Nombre de variable', maxLength: 64 },
      { name: 'dataType', type: 'select', label: 'Tipo de dato', options: DATA_TYPES },
      { name: 'sourceType', type: 'select', label: 'Origen del dato', options: SOURCE_TYPES },
      { name: 'example', type: 'text', label: 'Ejemplo (documental)', maxLength: 120 },
    ],
  },
  {
    type: 'forms.validation', name: 'Validación', variant: 'diamond', size: NODE_SIZE.standard,
    ports: ENGINEERING_PORTS,
    defaults: { label: 'Validar campo', subtitle: 'regla de negocio', icon: 'shield', category: 'forms', description: '', variableName: '', validation: '', errorMessage: '' },
    fields: [...BASE_FIELDS,
      { name: 'variableName', type: 'text', label: 'Variable evaluada', maxLength: 64 },
      { name: 'validation', type: 'textarea', label: 'Condición / regla', maxLength: 240 },
      { name: 'errorMessage', type: 'text', label: 'Mensaje si no cumple', maxLength: 120 },
    ],
  },
  {
    type: 'forms.submit', name: 'Enviar formulario', variant: 'pill', size: NODE_SIZE.standard,
    ports: ENGINEERING_PORTS,
    defaults: { label: 'Guardar', subtitle: 'envío del formulario', icon: 'send', category: 'forms', description: '', method: '', endpoint: '' },
    fields: [...BASE_FIELDS,
      { name: 'method', type: 'select', label: 'Método HTTP (se hereda de API REST conectada)', options: METHODS },
      { name: 'endpoint', type: 'text', label: 'Ruta (se hereda de API REST conectada)', maxLength: 160 },
    ],
  },
]
