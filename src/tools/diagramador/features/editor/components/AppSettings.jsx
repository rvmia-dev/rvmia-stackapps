import { useEffect, useState } from 'react'
import { Settings2, SlidersHorizontal } from 'lucide-react'
import styles from '../editor.module.css'

const THEMES = [
  { id: 'graphite', label: 'Grafito técnico', description: 'Oscuro · alto contraste' },
  { id: 'blueprint', label: 'Plano azul', description: 'Fondo azul · rejilla cian' },
  { id: 'light', label: 'Claro de ingeniería', description: 'Lienzo claro · líneas grafito' },
]

export default function AppSettings({ snapToGrid, setSnapToGrid, showGrid, setShowGrid, gridSize, setGridSize, canvasTheme, setCanvasTheme }) {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (!open) return undefined
    const closeOnEscape = (event) => { if (event.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [open])

  return (
    <div className={styles.appSettings}>
      <button type="button" className={styles.appSettingsTrigger} aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen((value) => !value)} title="Configuración general de la aplicación">
        <Settings2 size={16} aria-hidden="true" /><span>Configuración</span>
      </button>
      {open && <div className={styles.appSettingsOverlay} role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setOpen(false) }}>
        <section className={styles.appSettingsPanel} role="dialog" aria-modal="false" aria-labelledby="df-settings-title">
          <header className={styles.appSettingsHeader}><span className={styles.appSettingsBadge}><SlidersHorizontal size={16} aria-hidden="true" /></span><div><h2 id="df-settings-title">Configuración de la aplicación</h2><p>Preferencias del editor de diagramas</p></div><button type="button" className={styles.appSettingsClose} onClick={() => setOpen(false)} aria-label="Cerrar configuración">×</button></header>
          <div className={styles.appSettingsBody}>
            <fieldset className={styles.appSettingsGroup}><legend>Apariencia</legend><label className={styles.appSettingsLabel}>Estilo del espacio de trabajo<select value={canvasTheme} onChange={(event) => setCanvasTheme(event.target.value)}>{THEMES.map((theme) => <option key={theme.id} value={theme.id}>{theme.label}</option>)}</select><small>{THEMES.find((theme) => theme.id === canvasTheme)?.description}</small></label></fieldset>
            <fieldset className={styles.appSettingsGroup}><legend>Movimiento y precisión</legend><label className={styles.appSettingsSwitch}><span><strong>Ajustar a cuadrícula</strong><small>{snapToGrid ? 'Los nodos se alinean por pasos' : 'Movimiento libre activado'}</small></span><input type="checkbox" checked={snapToGrid} onChange={(event) => setSnapToGrid(event.target.checked)} /></label></fieldset>
            <fieldset className={styles.appSettingsGroup}><legend>Cuadrícula del lienzo</legend><label className={styles.appSettingsSwitch}><span><strong>Mostrar cuadrícula</strong><small>Guía visual de alineación</small></span><input type="checkbox" checked={showGrid} onChange={(event) => setShowGrid(event.target.checked)} /></label><label className={styles.appSettingsLabel}>Separación <output>{gridSize} px</output><input className={styles.appSettingsRange} type="range" min="8" max="64" step="8" value={gridSize} disabled={!showGrid && !snapToGrid} onChange={(event) => setGridSize(Number(event.target.value))} /></label></fieldset>
          </div>
          <footer className={styles.appSettingsFooter}><span>Se guarda automáticamente en este navegador.</span><button type="button" onClick={() => setOpen(false)}>Listo</button></footer>
        </section>
      </div>}
    </div>
  )
}
