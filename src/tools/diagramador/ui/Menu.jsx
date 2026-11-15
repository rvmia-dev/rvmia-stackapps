// IE/A01: menú desplegable reutilizable (botón + lista). Se cierra con Esc, clic afuera o al elegir.
import { createElement, useEffect, useId, useRef, useState } from 'react'
import Button from './Button.jsx'
import { useEscape } from './useEscape.js'
import styles from './ui.module.css'

const MENU_ANCHO = 260

/**
 * @param {{ icon, label, text?, items: Array<{ key, label, icon?, onSelect, disabled? } | { divider: true, key }>, align?: 'left'|'right', disabled? }} props
 */
export default function Menu({ icon, label, text, items = [], align = 'right', disabled = false, variant = 'ghost' }) {
  const [open, setOpen] = useState(false)
  const [pos, setPos] = useState(null)
  const ref = useRef(null)
  const id = useId()
  useEscape(open, () => setOpen(false))

  useEffect(() => {
    if (!open) return undefined
    const fuera = (event) => {
      if (ref.current && !ref.current.contains(event.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', fuera)
    return () => document.removeEventListener('pointerdown', fuera)
  }, [open])

  // Posición calculada al abrir: pegado al botón y siempre dentro de la pantalla (responsive).
  const alternar = () => {
    if (open) {
      setOpen(false)
      return
    }
    const r = ref.current?.getBoundingClientRect?.() || { left: 0, right: 0, bottom: 0 }
    const ancho = Math.min(MENU_ANCHO, window.innerWidth - 16)
    const preferido = align === 'left' ? r.left : r.right - ancho
    setPos({ top: r.bottom + 6, left: Math.max(8, Math.min(preferido, window.innerWidth - ancho - 8)), width: ancho })
    setOpen(true)
  }

  return (
    <div className={styles.menu} ref={ref}>
      <Button icon={icon} label={text ? undefined : label} title={label} variant={variant} disabled={disabled} aria-haspopup="menu" aria-expanded={open} aria-controls={id} onClick={alternar}>
        {text}
      </Button>
      {open && (
        <ul id={id} role="menu" aria-label={label} className={styles.menuList} style={pos || undefined}>
          {items.map((item) =>
            item.divider ? (
              <li key={item.key} role="separator" className={styles.menuDivider} />
            ) : (
              <li key={item.key} role="none">
                <button
                  type="button"
                  role="menuitem"
                  className={styles.menuItem}
                  disabled={item.disabled}
                  onClick={() => {
                    setOpen(false)
                    item.onSelect?.()
                  }}
                >
                  {item.icon && createElement(item.icon, { size: 16, 'aria-hidden': 'true' })}
                  <span>{item.label}</span>
                  {item.hint && <small>{item.hint}</small>}
                </button>
              </li>
            ),
          )}
        </ul>
      )}
    </div>
  )
}
