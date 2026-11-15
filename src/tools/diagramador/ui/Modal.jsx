// AT/A01: ventana modal reutilizable (Esc o fondo para cerrar, ancho responsive min(..., 96vw)).
import { X } from 'lucide-react'
import Button from './Button.jsx'
import { useEscape } from './useEscape.js'
import styles from './ui.module.css'

export default function Modal({ open, title, onClose, footer = null, width = 520, children }) {
  useEscape(open, onClose)
  if (!open) return null
  return (
    <div className={styles.overlay}>
      <button type="button" className={styles.backdrop} aria-label="Cerrar" onClick={onClose} />
      <section className={styles.modal} role="dialog" aria-modal="true" aria-label={title} style={{ width: `min(${width}px, 96vw)` }}>
        <header className={styles.modalHeader}>
          <h2 className={styles.modalTitle}>{title}</h2>
          <Button icon={X} label="Cerrar" variant="ghost" onClick={onClose} />
        </header>
        <div className={styles.modalBody}>{children}</div>
        {footer && <footer className={styles.modalFooter}>{footer}</footer>}
      </section>
    </div>
  )
}
