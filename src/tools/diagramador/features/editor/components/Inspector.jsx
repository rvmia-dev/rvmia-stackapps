// A05: inspector de propiedades. Los campos salen del esquema de la figura (shape.fields).
// Al enfocar un campo se marca un punto de historial; escribir no crea un paso por tecla.
import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { SHORTCUTS } from '@diagramador/core/controllers/useKeyboardShortcuts.js'
import { createId } from '@diagramador/core/model/id.js'
import { actions } from '@diagramador/core/store/actions.js'
import { getShape } from '@diagramador/shapes/registry.js'
import Button from '@diagramador/ui/Button.jsx'
import { CheckboxField, SelectField, TextField } from '@diagramador/ui/Field.jsx'
import styles from '../editor.module.css'

function SchemaField({ field, value, onFocus, onChange }) {
  if (field.type === 'checkbox') {
    return <CheckboxField label={field.label} checked={value} onChange={(next) => onChange(next, false)} />
  }
  if (field.type === 'select') {
    return <SelectField label={field.label} value={value} options={field.options} onChange={(v) => onChange(v, false)} />
  }
  return (
    <TextField
      label={field.label}
      value={value}
      multiline={field.type === 'textarea'}
      maxLength={field.maxLength}
      onFocus={onFocus}
      onChange={(v) => onChange(v, true)}
    />
  )
}

function NodeInspector({ node, dispatch }) {
  const shape = getShape(node.type)
  if (!shape) return <p>Tipo de nodo desconocido: {node.type}</p>
  const rotation = ((Number(node.data?.rotation) || 0) % 360 + 360) % 360
  const setRotation = (delta) => dispatch(actions.updateNodeData(node.id, { rotation: (rotation + delta + 360) % 360 }))
  return (
    <>
      <p className={styles.inspectorType}>{shape.name} · {node.type}</p>
      {['forms.form', 'forms.submit'].includes(node.type) && <p className={styles.formSchemaHint}>Conecta este nodo directamente a una API REST configurada para heredar automáticamente método y ruta.</p>}
      {(shape.fields || []).map((field) => (
        <SchemaField
          key={field.name}
          field={field}
          value={node.data?.[field.name]}
          onFocus={() => dispatch(actions.checkpoint())}
          onChange={(value, transient) => dispatch(actions.updateNodeData(node.id, { [field.name]: value }, transient))}
        />
      ))}
      <section className={styles.nodeTransformSection} aria-label="Transformación del nodo">
        <div className={styles.nodeTransformHeading}><h3>Giro y espejo</h3><span>{rotation}°</span></div>
        <div className={styles.nodeTransformGrid}>
          <Button label="Girar 90 grados a la izquierda" onClick={() => setRotation(-90)}>↶ 90°</Button>
          <Button label="Girar 90 grados a la derecha" onClick={() => setRotation(90)}>↷ 90°</Button>
          <Button label="Alternar espejo horizontal" onClick={() => dispatch(actions.updateNodeData(node.id, { flipX: !node.data?.flipX }))}>Espejo ↔</Button>
          <Button label="Alternar espejo vertical" onClick={() => dispatch(actions.updateNodeData(node.id, { flipY: !node.data?.flipY }))}>Espejo ↕</Button>
        </div>
      </section>
      {node.type === 'forms.form' && <FormFieldsTable node={node} dispatch={dispatch} />}
      <Button icon={Trash2} variant="danger" onClick={() => dispatch(actions.deleteSelection())}>Eliminar nodo</Button>
    </>
  )
}

const FORM_DATA_TYPES = [
  ['text', 'Texto'], ['number', 'Número'], ['currency', 'Moneda'], ['date', 'Fecha'],
  ['datetime', 'Fecha y hora'], ['boolean', 'Sí / No'], ['email', 'Correo'],
  ['phone', 'Teléfono'], ['select', 'Selección'], ['file', 'Archivo'], ['reference', 'Referencia'],
]

function FormFieldsTable({ node, dispatch }) {
  const fields = Array.isArray(node.data?.formFields) ? node.data.formFields : []
  const replaceFields = (next) => dispatch(actions.updateNodeData(node.id, { formFields: next }))
  const updateField = (fieldIndex, property, value) => {
    const next = fields.map((field, index) => index === fieldIndex ? { ...field, [property]: value } : field)
    dispatch(actions.updateNodeData(node.id, { formFields: next }, true))
  }
  const addField = () => {
    dispatch(actions.checkpoint())
    replaceFields([...fields, {
      id: createId('formfield'), variableName: `campo_${fields.length + 1}`, label: '',
      dataType: 'text', required: false, defaultValue: '', validation: '',
    }])
  }
  const removeField = (fieldIndex) => {
    dispatch(actions.checkpoint())
    replaceFields(fields.filter((_, index) => index !== fieldIndex))
  }

  return (
    <section className={styles.formSchema} aria-label="Campos del formulario">
      <div className={styles.formSchemaHeading}>
        <div><h3>Campos del formulario</h3><p>Define variables y reglas para cada dato que captura esta pantalla.</p></div>
        <Button icon={Plus} variant="primary" onClick={addField}>Agregar fila</Button>
      </div>
      {fields.length === 0 ? (
        <p className={styles.formSchemaEmpty}>Aún no hay campos. Agrega una fila para declarar la primera variable.</p>
      ) : (
        <div className={styles.formSchemaScroll}>
          <table className={styles.formSchemaTable}>
            <thead><tr><th>Variable</th><th>Etiqueta</th><th>Tipo</th><th>Obligatorio</th><th>Valor inicial</th><th>Validación</th><th><span className={styles.visuallyHidden}>Acciones</span></th></tr></thead>
            <tbody>{fields.map((field, index) => {
              const fieldId = field.id || `legacy-${index}`
              const bind = (property, value) => updateField(index, property, value)
              return <tr key={fieldId}>
                <td><input aria-label={`Variable fila ${index + 1}`} value={field.variableName || ''} placeholder="nombre_variable" onFocus={() => dispatch(actions.checkpoint())} onChange={(event) => bind('variableName', event.target.value)} /></td>
                <td><input aria-label={`Etiqueta fila ${index + 1}`} value={field.label || ''} placeholder="Nombre visible" onFocus={() => dispatch(actions.checkpoint())} onChange={(event) => bind('label', event.target.value)} /></td>
                <td><select aria-label={`Tipo de dato fila ${index + 1}`} value={field.dataType || 'text'} onFocus={() => dispatch(actions.checkpoint())} onChange={(event) => bind('dataType', event.target.value)}>{FORM_DATA_TYPES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></td>
                <td className={styles.formSchemaRequired}><input aria-label={`Obligatorio fila ${index + 1}`} type="checkbox" checked={Boolean(field.required)} onFocus={() => dispatch(actions.checkpoint())} onChange={(event) => bind('required', event.target.checked)} /></td>
                <td><input aria-label={`Valor inicial fila ${index + 1}`} value={field.defaultValue || ''} placeholder="Opcional" onFocus={() => dispatch(actions.checkpoint())} onChange={(event) => bind('defaultValue', event.target.value)} /></td>
                <td><input aria-label={`Validación fila ${index + 1}`} value={field.validation || ''} placeholder="Regla / formato" onFocus={() => dispatch(actions.checkpoint())} onChange={(event) => bind('validation', event.target.value)} /></td>
                <td><button type="button" className={styles.formSchemaDelete} aria-label={`Eliminar fila ${index + 1}`} title="Eliminar fila" onClick={() => removeField(index)}><Trash2 size={15} aria-hidden="true" /></button></td>
              </tr>
            })}</tbody>
          </table>
        </div>
      )}
      <p className={styles.formSchemaHint}>Los datos aquí son una especificación del diagrama; no se envían al ERP ni crean una pantalla funcional.</p>
    </section>
  )
}

function EdgeInspector({ edge, dispatch }) {
  const estilo = edge.data?.lineStyle || (edge.data?.dashed ? 'dashed' : 'solid')
  return (
    <>
      <p className={styles.inspectorType}>Conexión</p>
      <p className={styles.inspectorType}>Con la conexión seleccionada, arrastra directamente cualquier tramo de la línea para desplazarlo; también puedes usar los controles azules. Se conservan los extremos y se ajustan los codos. Mueve los puntos turquesa para afinar la ruta; usa × para quitarlos.</p>
      <TextField label="Etiqueta" value={edge.data?.label} maxLength={24}
        onFocus={() => dispatch(actions.checkpoint())}
        onChange={(label) => dispatch(actions.updateEdgeData(edge.id, { label }, true))} />
      <SelectField label="Ruta de conexión" value={edge.data?.route || 'bezier'} options={[
        { value: 'bezier', label: 'Curva Bézier' }, { value: 'straight', label: 'Recta' },
        { value: 'orthogonal', label: 'Ortogonal · codo horizontal' }, { value: 'step', label: 'Escalonada · codo vertical' },
      ]} onChange={(route) => dispatch(actions.updateEdgeData(edge.id, { route, curveOffsets: [], waypoints: [], routeVertices: [] }))} />
      <SelectField label="Tipo de línea" value={estilo} options={[
        { value: 'solid', label: 'Continua' }, { value: 'dashed', label: 'Trazos' },
        { value: 'dotted', label: 'Punteada' }, { value: 'dashdot', label: 'Trazo y punto' },
      ]} onChange={(lineStyle) => dispatch(actions.updateEdgeData(edge.id, { lineStyle }))} />
      <SelectField label="Sentido del flujo" value={edge.data?.arrow || (edge.data?.dashed ? 'none' : 'end')} options={[
        { value: 'none', label: 'Sin dirección' }, { value: 'end', label: 'Origen → destino' },
        { value: 'start', label: 'Destino → origen' }, { value: 'both', label: 'Bidireccional' },
      ]} onChange={(arrow) => dispatch(actions.updateEdgeData(edge.id, { arrow }))} />
      <SelectField label="Color" value={edge.data?.color || 'default'} options={[
        { value: 'default', label: 'Predeterminado' }, { value: '#4a8cff', label: 'Azul' },
        { value: '#18a999', label: 'Turquesa' }, { value: '#d98e04', label: 'Ámbar' },
        { value: '#cc4b4b', label: 'Rojo' }, { value: '#8b8b95', label: 'Gris' },
      ]} onChange={(color) => dispatch(actions.updateEdgeData(edge.id, { color: color === 'default' ? '' : color }))} />
      <SelectField label="Grosor" value={String(edge.data?.strokeWidth || 1.75)} options={[
        { value: '1.25', label: 'Fino' }, { value: '1.75', label: 'Normal' }, { value: '2.5', label: 'Grueso' }, { value: '3.5', label: 'Destacado' },
      ]} onChange={(value) => dispatch(actions.updateEdgeData(edge.id, { strokeWidth: Number(value) }))} />
      <Button icon={Trash2} variant="danger" onClick={() => dispatch(actions.deleteSelection())}>Eliminar conexión</Button>
    </>
  )
}

/** Nombre del diagrama: se edita localmente y se confirma al salir del campo o con Enter. */
function DiagramNameField({ name, dispatch }) {
  const [value, setValue] = useState(name)
  const commit = () => {
    if (value.trim()) dispatch(actions.renameDiagram(value))
    else setValue(name)
  }
  return (
    <TextField
      label="Nombre del diagrama"
      value={value}
      maxLength={80}
      onChange={setValue}
      onBlur={commit}
      onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
    />
  )
}

function DiagramInspector({ diagram, count, dispatch }) {
  return (
    <>
      <DiagramNameField key={diagram.name} name={diagram.name} dispatch={dispatch} />
      {count > 1 && (
        <>
          <p className={styles.inspectorType}>{count} elementos seleccionados</p>
          <Button icon={Trash2} variant="danger" onClick={() => dispatch(actions.deleteSelection())}>Eliminar selección</Button>
        </>
      )}
      <h3 className={styles.sectionTitle}>Atajos</h3>
      <dl className={styles.shortcuts}>
        {SHORTCUTS.map((s) => (
          <div key={s.keys} className={styles.shortcutRow}>
            <dt>{s.keys}</dt>
            <dd>{s.action}</dd>
          </div>
        ))}
      </dl>
    </>
  )
}

export default function Inspector({ diagram, selected, selectionCount, dispatch }) {
  if (selected?.kind === 'node') return <NodeInspector key={selected.item.id} node={selected.item} dispatch={dispatch} />
  if (selected?.kind === 'edge') return <EdgeInspector key={selected.item.id} edge={selected.item} dispatch={dispatch} />
  return <DiagramInspector diagram={diagram} count={selectionCount} dispatch={dispatch} />
}
