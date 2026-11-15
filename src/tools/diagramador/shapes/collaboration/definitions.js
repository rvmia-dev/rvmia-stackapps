import { defineShape } from '../common.js'

export const COLLABORATION_PALETTE = { id: 'collaboration', name: 'Colaboración · reuniones y comunicación' }
export const COLLABORATION_SHAPES = [
  ['calendar-event', 'Evento de calendario', 'calendar', 'Fecha, hora y participantes'],
  ['meeting-request', 'Invitación a reunión', 'mail', 'Convocatoria y confirmación'],
  ['whatsapp-message', 'WhatsApp · mensaje', 'message', 'Entrada de texto por webhook empresarial'],
  ['whatsapp-audio', 'WhatsApp · audio', 'volumeX', 'Adjunto de voz pendiente de transcripción'],
  ['whatsapp-webhook', 'Webhook de Meta', 'webhook', 'Recepción y validación de eventos'],
  ['whatsapp-reply', 'Respuesta por WhatsApp', 'send', 'Mensaje de confirmación o seguimiento'],
  ['meet-session', 'Google Meet', 'screen', 'Sesión de videoconferencia'],
  ['teams-session', 'Microsoft Teams', 'users', 'Reunión o canal de Teams'],
  ['webinar', 'Webinar', 'screen', 'Sesión con presentador y asistentes'],
  ['agenda', 'Agenda', 'table', 'Temas y duración prevista'],
  ['participant', 'Participante', 'user', 'Asistente · organizador · invitado'],
  ['chat', 'Chat de reunión', 'message', 'Mensajes y archivos compartidos'],
  ['recording', 'Grabación', 'play', 'Registro audiovisual'],
  ['transcript', 'Transcripción', 'file', 'Texto y marcas de tiempo'],
  ['decision', 'Decisión', 'check', 'Acuerdo aprobado'],
  ['action-item', 'Tarea de seguimiento', 'checkCircle', 'Responsable y vencimiento'],
  ['meeting-notes', 'Minuta', 'file', 'Resumen, acuerdos y pendientes'],
  ['notification', 'Notificación', 'bell', 'Aviso por correo o canal'],
].map(([slug, label, icon, subtitle]) => defineShape(`collaboration.${slug}`, label, { variant: 'wide', icon, category: 'integration', subtitle }))
