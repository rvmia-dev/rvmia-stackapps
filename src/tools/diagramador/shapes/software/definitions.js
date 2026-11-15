import { defineShape } from '../common.js'
import { BASE_FIELDS } from '../fields.js'

const makePalette = (id, name, specs) => ({ id, name, shapes: specs.map(([slug, label, icon, subtitle]) => defineShape(`software.${id}.${slug}`, label, { variant: 'wide', icon, category: 'integration', subtitle })) })

const architectureShapes = [
    ['web-client', 'Cliente web', 'globe', 'Navegador · SPA · PWA'], ['mobile-client', 'Aplicación móvil', 'screen', 'iOS · Android'],
    ['frontend', 'Frontend', 'code', 'Presentación e interacción'], ['backend', 'Backend', 'server', 'Servicios y reglas de negocio'],
    ['monolith', 'Aplicación monolítica', 'boxes', 'Despliegue como unidad'], ['microservice', 'Microservicio', 'container', 'Servicio independiente'],
    ['api-gateway', 'API Gateway', 'webhook', 'Enrutamiento y políticas API'], ['rest-api', 'API REST', 'link', 'Contrato HTTP'],
    ['database', 'Base de datos', 'database', 'Persistencia relacional o documental'], ['cache', 'Caché', 'memory', 'Datos temporales de acceso rápido'],
    ['message-broker', 'Broker de mensajes', 'message', 'Colas y eventos'], ['identity-provider', 'Identidad y acceso', 'key', 'Autenticación · autorización'],
    ['object-storage', 'Almacenamiento de objetos', 'hardDrive', 'Archivos y blobs'], ['external-service', 'Servicio externo', 'cloudCog', 'Proveedor o sistema tercero'],
  ].map(([slug, label, icon, subtitle]) => {
    const shape = defineShape(`software.architecture.${slug}`, label, { variant: 'wide', icon, category: 'integration', subtitle })
    if (slug !== 'rest-api') return shape
    return {
      ...shape,
      defaults: { ...shape.defaults, httpMethod: '', routePath: '' },
      fields: [...BASE_FIELDS,
        { name: 'httpMethod', type: 'select', label: 'Método HTTP', options: [
          { value: '', label: 'Pendiente de definir' }, { value: 'GET', label: 'GET' }, { value: 'POST', label: 'POST' },
          { value: 'PUT', label: 'PUT' }, { value: 'PATCH', label: 'PATCH' }, { value: 'DELETE', label: 'DELETE' },
        ] },
        { name: 'routePath', type: 'text', label: 'Ruta HTTP', maxLength: 160 },
      ],
    }
  })

export const SOFTWARE_PALETTES = [
  { id: 'software-architecture', name: 'Software · arquitectura', shapes: architectureShapes },
  makePalette('delivery', 'Software · desarrollo y entrega', [
    ['repository', 'Repositorio Git', 'folder', 'Código fuente y versiones'], ['branch', 'Rama de trabajo', 'gitBranch', 'Línea de cambios aislada'],
    ['code-review', 'Revisión de código', 'users', 'Aprobación y comentarios'], ['ci-pipeline', 'Pipeline CI', 'workflow', 'Integración continua'],
    ['test-suite', 'Pruebas automatizadas', 'check', 'Unitarias · integración · E2E'], ['build', 'Build', 'settings', 'Compilación y empaquetado'],
    ['artifact-registry', 'Registro de artefactos', 'package', 'Imágenes y paquetes versionados'], ['deployment', 'Despliegue', 'send', 'Publicación controlada'],
    ['environment', 'Ambiente', 'layers', 'Desarrollo · pruebas · producción'], ['monitoring', 'Observabilidad', 'activity', 'Métricas · trazas · registros'],
    ['feature-flag', 'Feature flag', 'sliders', 'Activación gradual de funciones'], ['incident', 'Incidente', 'alert', 'Alerta · diagnóstico · recuperación'],
  ]),
]
