// A05: categorías de acento (color solo en el icono, según la skill).
import { theme } from '@diagramador/config/theme.js'

export const CATEGORIES = Object.freeze({
  trigger: { label: 'Disparador', color: theme.accent.trigger },
  logic: { label: 'Lógica', color: theme.accent.logic },
  integration: { label: 'Integración', color: theme.accent.integration },
  ai: { label: 'Arquitectura IA', color: theme.accent.ai },
  alert: { label: 'Alerta', color: theme.accent.alert },
  neutral: { label: 'Neutro', color: theme.color.text },
  cloud: { label: 'Nube / infraestructura', color: '#37b7e8' },
  uml: { label: 'UML', color: '#e879f9' },
  data: { label: 'Datos / ER', color: '#fb923c' },
  forms: { label: 'Formularios y datos', color: '#38bdf8' },
  hvac: { label: 'HVAC', color: '#4dd0e1' },
  industrial: { label: 'Industrial / eléctrico', color: '#fbbf24' },
  science: { label: 'Ciencia planetaria', color: '#8ab4f8' },
})

export const CATEGORY_OPTIONS = Object.entries(CATEGORIES).map(([value, { label }]) => ({ value, label }))

export const categoryColor = (key) => {
  if (key === 'integration') return `var(--df-accent-integration, ${theme.accent.integration})`
  if (key === 'neutral' || !CATEGORIES[key]) return `var(--df-accent-neutral, ${theme.color.text})`
  return CATEGORIES[key].color
}


