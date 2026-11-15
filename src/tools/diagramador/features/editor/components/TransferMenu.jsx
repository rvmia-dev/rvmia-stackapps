// IE/A01: menús "Exportar" e "Importar" del editor (vista; la lógica está en useDiagramTransfer).
import { useRef, useState } from 'react'
import { ClipboardPaste, Download, FileCode2, FileImage, FileJson, FilePlus2, FileSpreadsheet, FileText, FileUp, FolderOpen, Save, Trash2, Upload } from 'lucide-react'
import Button from '@diagramador/ui/Button.jsx'
import Menu from '@diagramador/ui/Menu.jsx'
import Modal from '@diagramador/ui/Modal.jsx'
import styles from '../editor.module.css'
import { listNamedDiagrams, removeNamedDiagram } from '../export/localDiagramFile.js'

export default function TransferMenu({ ocupado, onExport, onImportFile, onImportText, onTemplate, onSaveDiagram, onSaveDiagramAs, onSaveLocalCopy, onNewProject, onOpenProject, onOpenSaved, saveStatus }) {
  const fileRef = useRef(null)
  const [newOpen, setNewOpen] = useState(false)
  const [projectName, setProjectName] = useState('Nuevo diagrama')
  const [savedOpen, setSavedOpen] = useState(false)
  const [savedProjects, setSavedProjects] = useState({})
  const [pasteOpen, setPasteOpen] = useState(false)
  const [pastedJson, setPastedJson] = useState('')
  const create = async () => {
    try {
      const created = await onNewProject(projectName)
      if (created !== false) setNewOpen(false)
    } catch (error) {
      console.error('[DIAGRAMA › CREAR PROYECTO]', error)
    }
  }
  const open = async () => {
    const opened = await onOpenProject()
    if (opened === false) fileRef.current?.click()
  }
  const showSaved = () => { setSavedProjects(listNamedDiagrams()); setSavedOpen(true) }
  const openSaved = async (saved) => {
    const opened = await onOpenSaved(saved.diagram)
    if (opened) setSavedOpen(false)
  }
  const deleteSaved = (id) => {
    try { removeNamedDiagram(id); setSavedProjects(listNamedDiagrams()) }
    catch (error) { console.error('[DIAGRAMA › PROYECTOS GUARDADOS] No se pudo eliminar la copia:', error) }
  }
  return (
    <>
      <Menu icon={FilePlus2} label="Proyectos" disabled={Boolean(ocupado)} items={[
        { key: 'new', label: 'Crear proyecto nuevo', hint: 'Inicia con un lienzo vacío', icon: FilePlus2, onSelect: () => { setProjectName('Nuevo diagrama'); setNewOpen(true) } },
        { key: 'open', label: 'Abrir proyecto desde archivo…', icon: FolderOpen, onSelect: open },
        { key: 'saved', label: 'Abrir guardados en este navegador…', icon: FolderOpen, onSelect: showSaved },
      ]} />
      <Menu
        icon={Download}
        label={ocupado && !['importar', 'guardando'].includes(ocupado) ? 'Exportando…' : 'Exportar diagrama'}
        disabled={Boolean(ocupado)}
        items={[
          { key: 'json', label: 'JSON interoperable', hint: 'nodos y conexiones editables', icon: FileJson, onSelect: () => onExport('json') },
          { key: 'png', label: 'Imagen PNG', hint: '2x', icon: FileImage, onSelect: () => onExport('png') },
          { key: 'pdf', label: 'PDF', hint: 'A4', icon: FileText, onSelect: () => onExport('pdf') },
          { key: 'html', label: 'HTML editable', hint: 'CSS/JS y datos embebidos', icon: FileCode2, onSelect: () => onExport('html') },
          { key: 'excel', label: 'Excel', hint: 'nodos y conexiones', icon: FileSpreadsheet, onSelect: () => onExport('excel') },
        ]}
      />
      <Button icon={FolderOpen} label="Abrir proyecto o diagrama" disabled={Boolean(ocupado)} onClick={open}>Abrir proyecto</Button>
      <Menu icon={Save} label={'Guardar · ' + (saveStatus || 'Listo')} disabled={Boolean(ocupado)} items={[
        { key: 'save', label: 'Guardar proyecto', hint: 'Actualiza el archivo asociado', icon: Save, onSelect: onSaveDiagram },
        { key: 'saveas', label: 'Guardar como…', hint: 'Crear o asociar otro archivo', icon: Save, onSelect: onSaveDiagramAs },
        { key: 'browser-copy', label: 'Guardar copia en este navegador', hint: 'Disponible sin archivo externo', icon: Save, onSelect: onSaveLocalCopy },
      ]} />
      <Menu
        icon={Upload}
        label={ocupado === 'importar' ? 'Leyendo archivo…' : 'Importar Excel o plantilla'}
        disabled={Boolean(ocupado)}
        items={[
          { key: 'file', label: 'Importar JSON, HTML editable o Excel…', icon: FileUp, onSelect: () => fileRef.current?.click() },
          { key: 'paste-json', label: 'Pegar JSON copiado…', hint: 'Pega el contenido JSON desde el portapapeles', icon: ClipboardPaste, onSelect: () => { setPastedJson(''); setPasteOpen(true) } },
          { key: 'div', divider: true },
          { key: 'plantilla', label: 'Descargar plantilla Excel', icon: FileSpreadsheet, onSelect: onTemplate },
        ]}
      />
      <input
        ref={fileRef}
        type="file"
        hidden
        accept=".html,.htm,.json,.xlsx,application/json,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        aria-label="Archivo JSON, HTML o Excel del diagrama"
        onChange={(e) => {
          const file = e.target.files?.[0]
          e.target.value = ''
          if (file) onImportFile(file)
        }}
      />
      <Modal
        open={newOpen}
        title="Crear proyecto de diagrama"
        onClose={() => setNewOpen(false)}
        footer={<><Button onClick={() => setNewOpen(false)}>Cancelar</Button><Button variant="primary" onClick={create}>Crear proyecto</Button></>}
      >
        <p className={styles.importText}>El lienzo iniciará vacío. Se guardará una copia del proyecto actual en la lista de guardados de este navegador.</p>
        <label className={styles.newProjectLabel}>
          Nombre del proyecto
          <input className={styles.newProjectInput} autoFocus maxLength={100} value={projectName} onChange={(event) => setProjectName(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') create() }} placeholder="Ej. Automatización de compras" />
        </label>
      </Modal>
      <Modal open={savedOpen} title="Proyectos guardados en este navegador" onClose={() => setSavedOpen(false)} width={620}>
        {Object.keys(savedProjects).length === 0
          ? <p className={styles.importText}>Aún no hay copias guardadas en este navegador.</p>
          : <ul className={styles.savedProjectList}>{Object.entries(savedProjects).sort((a, b) => (b[1].savedAt || '').localeCompare(a[1].savedAt || '')).map(([id, item]) => (
            <li key={id} className={styles.savedProjectItem}>
              <div><strong>{item.diagram?.name || 'Proyecto sin nombre'}</strong><small>{item.diagram?.nodes?.length || 0} nodos · {item.diagram?.edges?.length || 0} conexiones · {item.savedAt ? new Date(item.savedAt).toLocaleString('es-CO') : ''}</small></div>
              <div className={styles.savedProjectActions}><Button variant="primary" onClick={() => openSaved(item)}>Abrir</Button><Button icon={Trash2} label="Eliminar copia guardada" variant="danger" onClick={() => deleteSaved(id)} /></div>
            </li>
          ))}</ul>}
      </Modal>
      <Modal
        open={pasteOpen}
        title="Importar JSON pegado"
        onClose={() => setPasteOpen(false)}
        width={680}
        footer={<><Button onClick={() => setPasteOpen(false)}>Cancelar</Button><Button variant="primary" disabled={!pastedJson.trim() || Boolean(ocupado)} onClick={async () => { const imported = await onImportText(pastedJson); if (imported) setPasteOpen(false) }}>Validar y continuar</Button></>}
      >
        <p className={styles.importText}>Copia el JSON del diagrama, haz clic en el campo y pégalo con <kbd>Ctrl</kbd>+<kbd>V</kbd>. Luego podrás revisar el contenido antes de reemplazar o agregarlo.</p>
        <textarea
          className={styles.pasteJsonInput}
          aria-label="Contenido JSON del diagrama"
          placeholder="Pega aquí el JSON…"
          spellCheck={false}
          value={pastedJson}
          onChange={(event) => setPastedJson(event.target.value)}
        />
      </Modal>
    </>
  )
}
