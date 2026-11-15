// A01 → AT/A01: contenedor visual de la app (encabezado + navegación entre módulos + área principal).
// AT/A01 agrega <AppNav /> después del título y `mainLabel` (antes fijo "Lienzo"); el resto no cambia.
import { Workflow } from 'lucide-react'
import { APP_NAME } from '@diagramador/config/constants.js'
import { theme } from '@diagramador/config/theme.js'
import AppNav from './AppNav.jsx'
import styles from './AppShell.module.css'

export default function AppShell({ actions = null, mainLabel = 'Lienzo', children = null, canvasTheme = 'graphite' }) {
  return (
    <div className={styles.shell} data-canvas-theme={canvasTheme}>
      <header className={styles.header}>
        <Workflow size={20} color={theme.accent.logic} aria-hidden="true" />
        <h1 className={styles.title}>{APP_NAME}</h1>
        <AppNav />
        {actions}
      </header>
      <main className={styles.main} aria-label={mainLabel}>
        {children}
      </main>
    </div>
  )
}
