// Navegación principal del diseñador de diagramas.
import { createElement } from 'react'
import { Workflow } from 'lucide-react'
import { ROUTES } from '@diagramador/app/router/routes.js'
import { useHashRoute } from '@diagramador/app/router/useHashRoute.js'
import styles from './AppShell.module.css'

const ITEMS = [
  { route: ROUTES.diagramas, icon: Workflow },
]

export default function AppNav() {
  const { path } = useHashRoute()
  return (
    <nav className={styles.nav} aria-label="Módulos">
      {ITEMS.map(({ route, icon }) => (
        <a
          key={route.path}
          href={`#${route.path}`}
          className={`${styles.navLink} ${path === route.path ? styles.navActive : ''}`}
          aria-current={path === route.path ? 'page' : undefined}
          title={route.label}
        >
          {createElement(icon, { size: 16, 'aria-hidden': 'true' })}
          <span className={styles.navText}>{route.label}</span>
        </a>
      ))}
    </nav>
  )
}
