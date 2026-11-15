// A05: campos de formulario reutilizables (texto, área de texto, lista, casilla).
import { useId } from 'react'
import styles from './ui.module.css'

function Wrapper({ id, label, children }) {
  return (
    <div className={styles.field}>
      <label className={styles.fieldLabel} htmlFor={id}>{label}</label>
      {children}
    </div>
  )
}

export function TextField({ label, value, onChange, multiline = false, ...rest }) {
  const id = useId()
  const Tag = multiline ? 'textarea' : 'input'
  return (
    <Wrapper id={id} label={label}>
      <Tag id={id} className={styles.input} value={value ?? ''} onChange={(e) => onChange?.(e.target.value)} {...rest} />
    </Wrapper>
  )
}

export function SelectField({ label, value, options = [], onChange, ...rest }) {
  const id = useId()
  return (
    <Wrapper id={id} label={label}>
      <select id={id} className={styles.input} value={value ?? ''} onChange={(e) => onChange?.(e.target.value)} {...rest}>
        {(Array.isArray(options) ? options : []).map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </Wrapper>
  )
}

export function CheckboxField({ label, checked, onChange }) {
  return (
    <label className={styles.checkbox}>
      <input type="checkbox" checked={Boolean(checked)} onChange={(e) => onChange?.(e.target.checked)} />
      {label}
    </label>
  )
}