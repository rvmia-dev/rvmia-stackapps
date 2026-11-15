// A05 → AT/A01: botón reutilizable. `icon` = componente lucide; si no hay `children` es botón de icono.
// AT/A01 agrega variant="primary" y `block` (ancho completo); el resto no cambia.
import styles from './ui.module.css'

export default function Button({ icon: Icon, label, children, variant = 'default', active = false, block = false, className = '', ...rest }) {
  const iconOnly = Icon && !children
  const classes = [
    styles.button,
    iconOnly ? styles.icon : '',
    variant === 'ghost' ? styles.ghost : '',
    variant === 'danger' ? styles.danger : '',
    variant === 'primary' ? styles.primary : '',
    block ? styles.block : '',
    active ? styles.active : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')
  return (
    <button type="button" className={classes} aria-label={label} title={label} aria-pressed={active || undefined} {...rest}>
      {Icon && <Icon size={18} aria-hidden="true" />}
      {children}
    </button>
  )
}
