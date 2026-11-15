// AT/A01: etiqueta de color (estado, tipo). Si recibe onClick se comporta como botón.
import styles from './ui.module.css'

export default function Tag({ color = '#94a3b8', icon: Icon, onClick, title, children }) {
  const contenido = (
    <>
      {Icon && <Icon size={13} aria-hidden="true" />}
      {children}
    </>
  )
  const style = { '--tag-c': color }
  if (onClick) {
    return (
      <button type="button" className={`${styles.tag} ${styles.tagButton}`} style={style} onClick={onClick} title={title}>
        {contenido}
      </button>
    )
  }
  return (
    <span className={styles.tag} style={style} title={title}>
      {contenido}
    </span>
  )
}
