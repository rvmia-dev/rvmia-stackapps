// AT/A01: avatar con iniciales; sin nombre se muestra vacío y punteado ("sin asignar").
import styles from './ui.module.css'

export default function Avatar({ text, title }) {
  return (
    <span className={`${styles.avatar} ${text ? '' : styles.avatarEmpty}`} title={title} aria-label={title}>
      {text || '?'}
    </span>
  )
}
