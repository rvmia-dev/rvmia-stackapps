import { useEffect, useState } from 'react'
import { PanelLeftClose, PanelRightClose, X } from 'lucide-react'
import Button from './Button.jsx'
import styles from './ui.module.css'

export default function SidePanel({ title, side = 'left', docked, open, onClose, children, collapsed = false, onToggle, width = 280, onWidthChange, minWidth = 210, maxWidth = 440, className = '' }) {
  const [viewportWidth, setViewportWidth] = useState(() => typeof window === 'undefined' ? 1280 : window.innerWidth)
  useEffect(() => {
    const onResize = () => setViewportWidth(window.innerWidth)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])
  if (!docked && !open) return null
  const sideClass = side === 'left' ? styles.panelLeft : styles.panelRight
  const Icon = docked ? (side === 'left' ? PanelLeftClose : PanelRightClose) : X
  const boundedMax = docked ? maxWidth : Math.max(minWidth, Math.min(maxWidth, Math.floor(viewportWidth * 0.88)))
  const boundedMin = docked ? minWidth : Math.min(minWidth, boundedMax)
  const boundedWidth = Math.max(boundedMin, Math.min(width, boundedMax))
  const updateWidth = (event) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return
    const bounds = event.currentTarget.parentElement.getBoundingClientRect()
    const rawWidth = side === 'left' ? event.clientX - bounds.left : bounds.right - event.clientX
    onWidthChange?.(Math.max(minWidth, Math.min(Math.min(maxWidth, Math.floor(viewportWidth * 0.88)), Math.round(rawWidth / 10) * 10)))
  }
  return (
    <>
      {!docked && <button type="button" className={styles.backdrop} aria-label={`Cerrar panel ${title}`} onClick={onClose} />}
      <aside className={[styles.panel, sideClass, docked ? '' : styles.drawer, docked && collapsed ? styles.panelCollapsed : '', className].filter(Boolean).join(' ')} style={{ '--df-panel-width': `${boundedWidth}px`, ...(docked ? { width: collapsed ? 0 : boundedWidth, flexBasis: collapsed ? 0 : boundedWidth } : {}) }} aria-label={title} aria-hidden={docked && collapsed} inert={docked && collapsed ? '' : undefined}>
        <div className={styles.panelHeader}>
          <div className={styles.panelHeaderContent}>
            <h2 className={styles.panelTitle}>{title}</h2>
          </div>
          <Button icon={Icon} label={docked ? `Plegar ${title}` : 'Cerrar panel'} variant="ghost" onClick={docked ? onToggle : onClose} />
        </div>
        <div className={styles.panelBody}>{children}</div>
        {docked && onWidthChange && <div className={[styles.resizeHandle, side === 'left' ? styles.resizeHandleLeft : styles.resizeHandleRight].join(' ')} role="separator" tabIndex={0} aria-orientation="vertical" aria-label={`Ajustar ancho de ${title}`} onPointerDown={(event) => { event.preventDefault(); event.currentTarget.setPointerCapture(event.pointerId) }} onPointerMove={updateWidth} onKeyDown={(event) => {
          if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
          event.preventDefault()
          const direction = event.key === 'ArrowRight' ? 1 : -1
          onWidthChange(Math.max(minWidth, Math.min(boundedMax, width + direction * (side === 'right' ? -10 : 10))))
        }} />}
      </aside>
    </>
  )
}
