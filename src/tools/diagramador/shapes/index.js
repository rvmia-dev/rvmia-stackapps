// A05: punto único de registro de paletas. Importar una sola vez (app/App.jsx y pruebas).
// En A09–A11 se agregan aquí UML, ER, nube, físico y HVAC.
import { registerPalette } from './registry.js'
import { AI_PALETTE, AI_SHAPES } from './ai/definitions.js'
import { N8N_PALETTE, N8N_SHAPES, RVMIA_PALETTE, RVMIA_SHAPES } from './n8n/definitions.js'
import { AZURE_PALETTE, AZURE_SHAPES, AWS_PALETTE, AWS_SHAPES, DIGITALOCEAN_PALETTE, DIGITALOCEAN_SHAPES, CONTAINER_PALETTE, CONTAINER_SHAPES, NETWORK_PALETTE, NETWORK_SHAPES } from './cloud/definitions.js'
import { UML_PALETTE, UML_SHAPES } from './uml/definitions.js'
import { ER_PALETTE, ER_SHAPES } from './entity-relations/definitions.js'
import { INDUSTRIAL_PALETTE, INDUSTRIAL_SHAPES } from './engineering/definitions.js'
import { HVAC_PALETTES } from './hvac/definitions.js'
import { INDUSTRIAL_PALETTES } from './industrial/definitions.js'
import { SOFTWARE_PALETTES } from './software/definitions.js'
import { COLLABORATION_PALETTE, COLLABORATION_SHAPES } from './collaboration/definitions.js'
import { FORMS_PALETTE, FORMS_SHAPES } from './forms/definitions.js'
import { EMAIL_PALETTE, EMAIL_SHAPES } from './software/emailDefinitions.js'
import { PLANETARY_PALETTE, PLANETARY_SHAPES } from './planetary/definitions.js'

let registered = false

export function registerAllShapes() {
  if (registered) return
  [
    [N8N_PALETTE, N8N_SHAPES], [RVMIA_PALETTE, RVMIA_SHAPES],
    [AZURE_PALETTE, AZURE_SHAPES], [AWS_PALETTE, AWS_SHAPES],
    [DIGITALOCEAN_PALETTE, DIGITALOCEAN_SHAPES], [CONTAINER_PALETTE, CONTAINER_SHAPES],
    [NETWORK_PALETTE, NETWORK_SHAPES], [AI_PALETTE, AI_SHAPES],
    [UML_PALETTE, UML_SHAPES], [ER_PALETTE, ER_SHAPES],
    [INDUSTRIAL_PALETTE, INDUSTRIAL_SHAPES],
    ...INDUSTRIAL_PALETTES.map(({ id, name, shapes }) => [{ id: `industrial-${id}`, name }, shapes]),
    ...SOFTWARE_PALETTES.map(({ id, name, shapes }) => [{ id: `software-${id}`, name }, shapes]),
    [COLLABORATION_PALETTE, COLLABORATION_SHAPES], [FORMS_PALETTE, FORMS_SHAPES], [EMAIL_PALETTE, EMAIL_SHAPES],
    [PLANETARY_PALETTE, PLANETARY_SHAPES],
    ...HVAC_PALETTES.map(({ id, name, shapes }) => [{ id, name: `HVAC · ${name}` }, shapes]),
  ].forEach(([palette, definitions]) => registerPalette(palette, definitions))
  registered = true
}

registerAllShapes()



