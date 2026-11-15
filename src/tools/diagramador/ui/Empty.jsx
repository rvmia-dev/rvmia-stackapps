// AT/A01: estado vacío reutilizable.
import { Inbox } from 'lucide-react'
import styles from './ui.module.css'

export default function Empty({ children, icon: Icon = Inbox }) {
  return (
    <div className={styles.empty}>
      <Icon size={28} aria-hidden="true" />
      <p>{children}</p>
    </div>
  )
}
