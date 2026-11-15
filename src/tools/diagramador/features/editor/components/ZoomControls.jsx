// A03: controles de zoom flotantes sobre el lienzo.
import { Maximize, ZoomIn, ZoomOut } from 'lucide-react'
import Button from '@diagramador/ui/Button.jsx'
import styles from '../editor.module.css'

export default function ZoomControls({ zoom, onZoomIn, onZoomOut, onReset, onFit }) {
  return (
    <div className={styles.zoomBar} role="toolbar" aria-label="Zoom">
      <Button icon={ZoomOut} label="Alejar" variant="ghost" onClick={onZoomOut} />
      <button type="button" className={styles.zoomValue} onClick={onReset} title="Zoom al 100 %">
        {Math.round((Number(zoom) || 1) * 100)} %
      </button>
      <Button icon={ZoomIn} label="Acercar" variant="ghost" onClick={onZoomIn} />
      <Button icon={Maximize} label="Encuadrar diagrama (1)" variant="ghost" onClick={onFit} />
    </div>
  )
}