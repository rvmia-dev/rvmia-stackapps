// A05 → IE/A01: barra de acciones del encabezado. En tablet/móvil incluye los botones de paneles.
// IE/A01 agrega `extra` (menús Exportar / Importar) antes de los botones de paneles; el resto no cambia.
import { AlignHorizontalDistributeCenter, AlignStartHorizontal, AlignStartVertical, ClipboardPaste, Copy, Group, Maximize2, Minimize2, PanelLeft, Redo2, SlidersHorizontal, Sparkles, Trash2, Ungroup, Undo2 } from 'lucide-react'
import Button from '@diagramador/ui/Button.jsx'
import AppSettings from './AppSettings.jsx'
import styles from '../editor.module.css'

export default function Toolbar({
  canUndo, canRedo, hasSelection, canCopy, canPaste, canGroup, canUngroup, canAlign, canDistribute, canBeautify, showPanelToggles, paletteOpen, inspectorOpen, focusMode,
  onUndo, onRedo, onDelete, onCopy, onPaste, onGroup, onUngroup, onAlignLeft, onAlignTop, onDistribute, onBeautify, onTogglePalette, onToggleInspector, onToggleFocus, appSettings, extra = null,
}) {
  return (
    <div className={styles.toolbar} role="toolbar" aria-label="Acciones del editor">
      {showPanelToggles && (
        <Button icon={PanelLeft} label="Paleta de nodos" variant="ghost" active={paletteOpen} onClick={onTogglePalette} />
      )}
      <Button icon={Undo2} label="Deshacer (Ctrl+Z)" variant="ghost" disabled={!canUndo} onClick={onUndo} />
      <Button icon={Redo2} label="Rehacer (Ctrl+Y)" variant="ghost" disabled={!canRedo} onClick={onRedo} />
      <span className={styles.separator} aria-hidden="true" />
      <Button icon={Copy} label="Copiar selección (Ctrl+C)" variant="ghost" disabled={!canCopy} onClick={onCopy} />
      <Button icon={ClipboardPaste} label="Pegar (Ctrl+V)" variant="ghost" disabled={!canPaste} onClick={onPaste} />
      <Button icon={Trash2} label="Eliminar selección (Supr)" variant="ghost" disabled={!hasSelection} onClick={onDelete} />
      <Button icon={Group} label="Agrupar selección (Ctrl+G)" variant="ghost" disabled={!canGroup} onClick={onGroup} />
      <Button icon={Ungroup} label="Desagrupar selección (Ctrl+Shift+G)" variant="ghost" disabled={!canUngroup} onClick={onUngroup} />
      <Button icon={AlignStartHorizontal} label="Alinear a la izquierda" variant="ghost" disabled={!canAlign} onClick={onAlignLeft} />
      <Button icon={AlignStartVertical} label="Alinear arriba" variant="ghost" disabled={!canAlign} onClick={onAlignTop} />
      <Button icon={AlignHorizontalDistributeCenter} label="Distribuir horizontalmente" variant="ghost" disabled={!canDistribute} onClick={onDistribute} />
      <Button icon={Sparkles} label="Beautify · ordenar nodos y conexiones" variant="ghost" disabled={!canBeautify} onClick={onBeautify} />
      {extra && <span className={styles.separator} aria-hidden="true" />}
      {extra}
      {showPanelToggles && (
        <Button icon={SlidersHorizontal} label={inspectorOpen ? "Plegar propiedades" : "Mostrar propiedades"} variant="ghost" active={inspectorOpen} onClick={onToggleInspector} />
      )}
      <AppSettings {...appSettings} />
      <Button icon={focusMode ? Minimize2 : Maximize2} label={focusMode ? "Restaurar paneles" : "Área de trabajo completa"} variant="ghost" active={focusMode} onClick={onToggleFocus} />
    </div>
  )
}
