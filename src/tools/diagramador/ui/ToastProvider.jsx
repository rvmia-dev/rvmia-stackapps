// AT/A01: proveedor de avisos breves (éxito, error, info). Equivale a message.success/error de antd en el ERP.
import { useCallback, useMemo, useRef, useState } from 'react'
import { CircleCheck, Info, TriangleAlert, X } from 'lucide-react'
import { ToastContext } from './toastContext.js'
import styles from './ui.module.css'

const ICONOS = { success: CircleCheck, error: TriangleAlert, warning: TriangleAlert, info: Info }
const DURACION = 3500

export default function ToastProvider({ children }) {
  const [avisos, setAvisos] = useState([])
  const contador = useRef(0)

  const cerrar = useCallback((id) => setAvisos((lista) => lista.filter((a) => a.id !== id)), [])

  const mostrar = useCallback(
    (tipo, texto) => {
      contador.current += 1
      const id = contador.current
      setAvisos((lista) => [...lista.slice(-3), { id, tipo, texto: String(texto || '') }])
      window.setTimeout(() => cerrar(id), DURACION)
    },
    [cerrar],
  )

  const api = useMemo(
    () => ({
      success: (t) => mostrar('success', t),
      error: (t) => mostrar('error', t),
      warning: (t) => mostrar('warning', t),
      info: (t) => mostrar('info', t),
    }),
    [mostrar],
  )

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className={styles.toasts} role="status" aria-live="polite">
        {avisos.map((a) => {
          const Icono = ICONOS[a.tipo] || Info
          return (
            <div key={a.id} className={`${styles.toast} ${styles[`toast_${a.tipo}`] || ''}`}>
              <Icono size={18} aria-hidden="true" />
              <span>{a.texto}</span>
              <button type="button" className={styles.toastClose} aria-label="Cerrar aviso" onClick={() => cerrar(a.id)}>
                <X size={14} />
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}
