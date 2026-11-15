// AT/A01: cajón lateral derecho reutilizable para detalles (560 px en escritorio, ancho completo en móvil).
import { X } from 'lucide-react'
import Button from './Button.jsx'
import { useEscape } from './useEscape.js'
import styles from './ui.module.css'

export default function Drawer({ open, title, onClose, width = 560, children }) {
  useEscape(open, onClose)
  if (!open) return null
  return (
    <div className={styles.overlay}>
      <button type="button" className={styles.backdrop} aria-label="Cerrar" onClick={onClose} />
      <aside className={styles.sheet} role="dialog" aria-modal="true" aria-label={title} style={{ width: `min(${width}px, 100vw)` }}>
        <header className={styles.modalHeader}>
          <h2 className={styles.modalTitle}>{title}</h2>
          <Button icon={X} label="Cerrar" variant="ghost" onClick={onClose} />
        </header>
        <div className={styles.sheetBody}>{children}</div>
      </aside>
    </div>
  )
}
