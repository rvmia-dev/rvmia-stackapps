import { defineShape } from '../common.js'
import { BASE_FIELDS } from '../fields.js'

const selectField = (name, label, options) => ({
  name,
  type: 'select',
  label,
  options: options.map(([value, optionLabel]) => ({ value, label: optionLabel })),
})

const modelShape = defineShape('nasa.planetary-3d', 'Modelo planetario 3D NASA', {
  variant: 'wide',
  icon: 'orbit',
  category: 'science',
  subtitle: 'Importación · procesamiento · visualización 3D',
  description: 'Componente para integrar modelos planetarios publicados por NASA. El formato y el detalle dependen del recurso seleccionado.',
})

export const PLANETARY_PALETTE = { id: 'nasa-planetary', name: 'NASA · ciencia planetaria 3D' }
export const PLANETARY_SHAPES = [{
  ...modelShape,
  defaults: {
    ...modelShape.defaults,
    celestialBody: 'Mars',
    nasaSource: 'https://science.nasa.gov/3d-resources/',
    modelFormat: 'glTF / GLB',
    assetUrl: '',
    dataLayer: '',
  },
  fields: [
    ...BASE_FIELDS,
    selectField('celestialBody', 'Cuerpo celeste', [
      ['Sun', 'Sol'], ['Mercury', 'Mercurio'], ['Venus', 'Venus'], ['Earth', 'Tierra'], ['Moon', 'Luna'],
      ['Mars', 'Marte'], ['Phobos', 'Fobos'], ['Deimos', 'Deimos'], ['Jupiter', 'Júpiter'], ['Europa', 'Europa'],
      ['Saturn', 'Saturno'], ['Titan', 'Titán'], ['Uranus', 'Urano'], ['Neptune', 'Neptuno'], ['Pluto', 'Plutón'], ['Other', 'Otro'],
    ]),
    selectField('nasaSource', 'Fuente NASA', [
      ['https://science.nasa.gov/3d-resources/', 'NASA 3D Resources'],
      ['https://science.nasa.gov/eyes/', 'Eyes on the Solar System'],
      ['https://trek.nasa.gov/', 'NASA Solar System Treks'],
    ]),
    selectField('modelFormat', 'Formato objetivo', [['glTF / GLB', 'glTF / GLB'], ['USDZ', 'USDZ'], ['STL', 'STL'], ['OBJ', 'OBJ'], ['Según recurso', 'Según recurso']]),
    { name: 'assetUrl', type: 'text', label: 'URL del modelo o dataset', maxLength: 320 },
    { name: 'dataLayer', type: 'text', label: 'Capa / instrumento / misión', maxLength: 120 },
  ],
}]
