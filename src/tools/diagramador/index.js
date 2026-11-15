// VD/A04: API pública de la herramienta Diagramador de flujos dentro del Diseñador de vistas.
// El resto del diseñador importa SOLO desde aquí (nunca archivos internos de la herramienta).
export { default as DiagramadorTool } from './app/App.jsx'
export { createDesignerLink, cleanPatchData, isDiagram, LINK_MSG, PATCHABLE_FIELDS } from './integrations/designerLink.js'
