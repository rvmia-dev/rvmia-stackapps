import { defineShape } from '../common.js'
import { BASE_FIELDS } from '../fields.js'

export const EMAIL_PALETTE = { id: 'email-platforms', name: 'Correo y productividad' }

const AUTH_OPTIONS = [
  { value: 'oauth2', label: 'OAuth 2.0' },
  { value: 'service-account', label: 'Cuenta de servicio' },
  { value: 'app-password', label: 'Contraseña de aplicación' },
  { value: 'managed-identity', label: 'Identidad administrada' },
]
const PROTOCOL_OPTIONS = [
  { value: 'api', label: 'API del proveedor' },
  { value: 'imap-smtp', label: 'IMAP / SMTP' },
  { value: 'ews', label: 'Exchange Web Services' },
]
const COMMON_FIELDS = [
  ...BASE_FIELDS,
  { name: 'functions', type: 'textarea', label: 'Funciones', maxLength: 400 },
  { name: 'authMethod', type: 'select', label: 'Autenticación', options: AUTH_OPTIONS },
  { name: 'protocol', type: 'select', label: 'Protocolo / integración', options: PROTOCOL_OPTIONS },
  { name: 'account', type: 'text', label: 'Cuenta o tenant', maxLength: 120 },
]

function provider(type, name, subtitle, functions, authMethod = 'oauth2', protocol = 'api') {
  const shape = defineShape(type, name, { variant: 'wide', icon: 'mail', category: 'integration', subtitle })
  return {
    ...shape,
    defaults: { ...shape.defaults, functions, authMethod, protocol, account: '' },
    fields: COMMON_FIELDS,
  }
}

export const EMAIL_SHAPES = [
  provider('email.gmail', 'Gmail', 'Correo · búsqueda · etiquetas', 'Leer y buscar mensajes; enviar y responder; gestionar hilos, etiquetas y adjuntos; recibir notificaciones mediante watch.', 'oauth2', 'api'),
  provider('email.outlook', 'Outlook', 'Correo · calendario · contactos', 'Leer, buscar, enviar y responder mensajes; administrar carpetas y adjuntos; acceder a calendario y contactos.', 'oauth2', 'api'),
  provider('email.exchange', 'Exchange Online', 'Buzones · reglas · calendario', 'Consultar y enviar correo; administrar buzones, carpetas, reglas, calendarios y contactos según permisos del tenant.', 'oauth2', 'api'),
  provider('email.smtp-imap', 'Correo IMAP / SMTP', 'Proveedor compatible', 'Recibir y sincronizar mensajes con IMAP; enviar correo con SMTP; consultar carpetas y adjuntos según el servidor.', 'oauth2', 'imap-smtp'),
  provider('email.google-workspace', 'Google Workspace', 'Gmail · Drive · Calendar', 'Gmail: correo y etiquetas. Drive: archivos compartidos. Calendar: eventos y disponibilidad. Admin SDK: usuarios y grupos con privilegios autorizados.'),
  provider('email.microsoft-365', 'Microsoft 365', 'Outlook · Teams · OneDrive · SharePoint', 'Outlook: correo y calendario. Teams: chats y reuniones. OneDrive / SharePoint: archivos. Microsoft Graph: acceso unificado según permisos del tenant.'),
]
