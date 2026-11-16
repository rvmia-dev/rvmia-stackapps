import { defineShape } from '../common.js'
import { BASE_FIELDS } from '../fields.js'

const makePalette = (id, name, specs) => ({ id, name, shapes: specs.map(([slug, label, icon, subtitle]) => defineShape(`software.${id}.${slug}`, label, { variant: 'wide', icon, category: 'integration', subtitle })) })
const selectField = (name, label, values) => ({ name, type: 'select', label, options: values.map(([value, optionLabel]) => ({ value, label: optionLabel })) })
const withFields = (shape, defaults, fields) => ({ ...shape, defaults: { ...shape.defaults, ...defaults }, fields: [...BASE_FIELDS, ...fields] })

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

const deliveryBasePalette = makePalette('delivery', 'Software · desarrollo y entrega', [
      ['repository', 'Repositorio Git', 'folder', 'Código fuente y versiones'], ['branch', 'Rama Git', 'gitBranch', 'Feature · release · hotfix'],
      ['commit', 'Commit', 'gitBranch', 'Cambio versionado con mensaje'], ['pull-request', 'Pull request / Merge request', 'users', 'Propuesta de cambios y revisión'],
      ['code-review', 'Revisión de código', 'users', 'Aprobación · comentarios · checks'], ['merge', 'Merge', 'gitBranch', 'Integración de ramas'],
      ['tag-release', 'Tag / Release', 'tag', 'Versión identificable'], ['git-webhook', 'Webhook Git', 'webhook', 'Evento de push, PR o tag'],
      ['ci-pipeline', 'Pipeline CI/CD', 'workflow', 'Flujo automatizado por etapas'], ['ci-runner', 'Runner', 'play', 'Ejecutor hospedado o propio'],
      ['lint', 'Lint y formato', 'check', 'Reglas de calidad estática'], ['security-scan', 'Análisis de seguridad', 'shield', 'SAST · dependencias · secretos'],
      ['test-suite', 'Pruebas automatizadas', 'check', 'Unitarias · integración · E2E'], ['build', 'Build', 'settings', 'Compilación y empaquetado'],
      ['docker-build', 'Build de imagen Docker', 'container', 'Dockerfile · tags · capas'], ['container-scan', 'Análisis de imagen', 'shield', 'Vulnerabilidades y políticas'],
      ['artifact-registry', 'Registro de artefactos', 'package', 'Imágenes y paquetes versionados'], ['approval-gate', 'Aprobación de despliegue', 'check', 'Control manual por ambiente'],
      ['deployment', 'Despliegue', 'send', 'Publicación controlada'], ['rollback', 'Rollback', 'repeat', 'Reversión a versión estable'],
      ['environment', 'Ambiente', 'layers', 'Desarrollo · pruebas · producción'], ['monitoring', 'Observabilidad', 'activity', 'Métricas · trazas · registros'],
      ['feature-flag', 'Feature flag', 'sliders', 'Activación gradual de funciones'], ['incident', 'Incidente', 'alert', 'Alerta · diagnóstico · recuperación'],
    ])

const deliveryPalette = {
  ...deliveryBasePalette,
  shapes: deliveryBasePalette.shapes.map((shape) => {
      if (shape.type === 'software.delivery.repository') return withFields(shape,
        { provider: 'GitHub', repositoryUrl: '', defaultBranch: 'main' },
        [selectField('provider', 'Plataforma Git', [['GitHub', 'GitHub'], ['GitLab', 'GitLab'], ['Bitbucket', 'Bitbucket'], ['Gitea', 'Gitea'], ['self-hosted', 'Git autohospedado']]), { name: 'repositoryUrl', type: 'text', label: 'URL del repositorio', maxLength: 240 }, { name: 'defaultBranch', type: 'text', label: 'Rama predeterminada', maxLength: 80 }])
      if (shape.type === 'software.delivery.branch') return withFields(shape,
        { branchName: 'feature/nueva-funcion', baseBranch: 'main', branchStrategy: 'GitHub Flow' },
        [{ name: 'branchName', type: 'text', label: 'Nombre de rama', maxLength: 100 }, { name: 'baseBranch', type: 'text', label: 'Rama base', maxLength: 100 }, selectField('branchStrategy', 'Estrategia', [['GitHub Flow', 'GitHub Flow'], ['Git Flow', 'Git Flow'], ['Trunk-based', 'Trunk-based'], ['Release branches', 'Ramas de release']])])
      if (shape.type === 'software.delivery.ci-pipeline') return withFields(shape,
        { ciPlatform: 'GitHub Actions', trigger: 'push' },
        [selectField('ciPlatform', 'Plataforma', [['GitHub Actions', 'GitHub Actions'], ['GitLab CI', 'GitLab CI'], ['Jenkins', 'Jenkins'], ['Azure Pipelines', 'Azure Pipelines'], ['Bitbucket Pipelines', 'Bitbucket Pipelines'], ['CircleCI', 'CircleCI'], ['Genérica', 'Genérica']]), selectField('trigger', 'Disparador', [['push', 'Push'], ['pull_request', 'Pull request'], ['tag', 'Tag'], ['schedule', 'Programado'], ['manual', 'Manual']])])
      return shape
  }),
}

export const SOFTWARE_PALETTES = [
  { id: 'software-architecture', name: 'Software · arquitectura', shapes: architectureShapes },
  deliveryPalette,
]
