// IE/A01: confirmación de importación: resumen, filas descartadas y aviso de reemplazo (se puede deshacer).
import Button from '@diagramador/ui/Button.jsx'
import Modal from '@diagramador/ui/Modal.jsx'
import styles from '../editor.module.css'

export default function ImportPreviewModal({ previa, actual, onCancel, onConfirm, onAddComponent }) {
  if (!previa) return null
  const { diagram, errores, archivo } = previa
  return (
    <Modal
      open
      title="Importar diagrama"
      onClose={onCancel}
      width={520}
      footer={
        <>
          <Button onClick={onCancel}>Cancelar</Button>
          {previa.esJson && <Button variant="primary" onClick={onAddComponent}>Agregar componente</Button>}
          <Button variant={previa.esJson ? 'secondary' : 'primary'} onClick={onConfirm}>
            Reemplazar diagrama
          </Button>
        </>
      }
    >
      <p className={styles.importText}>
        <b>{archivo}</b> trae «{diagram.name}» con <b>{diagram.nodes.length}</b> nodos y <b>{diagram.edges.length}</b> conexiones.
      </p>
      <p className={styles.importText}>
        {previa.esJson
          ? <>Puedes agregarlo como componente al diagrama «{actual.name}» sin perder su contenido, o reemplazarlo de forma explícita. El agregado se puede deshacer con <kbd>Ctrl</kbd>+<kbd>Z</kbd>.</>
          : <>Va a reemplazar «{actual.name}» ({actual.nodes.length} nodos). Si te equivocás, <kbd>Ctrl</kbd>+<kbd>Z</kbd> lo deshace.</>}
      </p>
      {errores.length > 0 && (
        <>
          <p className={styles.importWarn}>{errores.length} fila(s) no se importaron:</p>
          <ul className={styles.importErrors}>
            {errores.slice(0, 50).map((e, i) => (
              <li key={`${e.hoja}-${e.fila}-${i}`}>
                {e.hoja}, fila {e.fila}: {e.motivo}
              </li>
            ))}
          </ul>
        </>
      )}
    </Modal>
  )
}
