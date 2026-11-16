// IE/A03: persistencia de archivo local del diagrama; autosave no abre diálogos.
import { sanitizeDiagram } from '@diagramador/core/model/diagram.js'
import { nombreArchivo, textoABlob } from '@diagramador/core/services/export/download.js'
import { isStackInterchange, LEGACY_DESIGNER_FILE_FORMAT, projectToDiagram } from '../../../../../services/viewDiagramAdapter.js'
import { migrateDiagramNodeTypes } from '../../../../../model/diagramCompatibility.js'

const FORMAT = 'RVMIA-stack-apps'
const LEGACY_FORMAT = 'sw-flows-desing-diagram'
const DB = 'stack-apps-sw-flows-desing-local-files'
const STORE = 'handles'
const KEY = 'flow-diagram'
const LOCAL_DIAGRAM_KEY = 'stack-apps:sw-flows-desing:current-diagram:v1'
const LOCAL_PROJECTS_KEY = 'stack-apps:sw-flows-desing:saved-diagrams:v1'
function openDb() {
  return new Promise((resolve, reject) => {
    if (!globalThis.indexedDB) return reject(new Error('IndexedDB no está disponible.'))
    const req = indexedDB.open(DB, 1)
    req.onupgradeneeded = () => req.result.createObjectStore(STORE)
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error || new Error('No se pudo abrir el almacenamiento local.'))
  })
}
async function handleGuardado(handle = null, write = false) {
  const db = await openDb()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, write ? 'readwrite' : 'readonly')
    const store = tx.objectStore(STORE)
    const req = write ? (store.put(handle, KEY), null) : store.get(KEY)
    if (write) {
      tx.oncomplete = () => { db.close(); resolve(handle) }
      tx.onerror = () => { db.close(); reject(tx.error || new Error('No se pudo recordar el destino del archivo.')) }
    } else {
      req.onsuccess = () => { const value = req.result || null; db.close(); resolve(value) }
      req.onerror = () => { db.close(); reject(req.error || new Error('No se pudo recuperar el destino del archivo.')) }
    }
  })
}
function jsonDiagram(diagram) {
  return JSON.stringify({ format: FORMAT, version: 1, kind: 'flow-diagram', updatedAt: new Date().toISOString(), diagram }, null, 2)
}
async function writeFile(handle, diagram) {
  const writable = await handle.createWritable()
  try { await writable.write(jsonDiagram(diagram)); await writable.close() }
  catch (error) {
    try { await writable.abort() } catch (abortError) { console.error('[DIAGRAMA › ABORTAR GUARDADO]', abortError) }
    throw error
  }
  return handle.name
}
export async function saveDiagramFile(diagram) {
  if (typeof window.showSaveFilePicker !== 'function') {
    const error = new Error('Este navegador no permite actualizar un archivo local automáticamente.')
    error.code = 'FILE_SYSTEM_ACCESS_UNSUPPORTED'
    throw error
  }
  let handle = await handleGuardado()
  if (!handle) {
    handle = await window.showSaveFilePicker({ suggestedName: nombreArchivo(diagram?.name || 'diagrama', 'json'), types: [{ description: 'Diagrama editable', accept: { 'application/json': ['.json'] } }] })
    const name = await writeFile(handle, diagram)
    await handleGuardado(handle, true)
    return name
  } else {
    let permission = await handle.queryPermission({ mode: 'readwrite' })
    if (permission !== 'granted') permission = await handle.requestPermission({ mode: 'readwrite' })
    if (permission !== 'granted') {
      handle = await window.showSaveFilePicker({ suggestedName: nombreArchivo(diagram?.name || 'diagrama', 'json'), types: [{ description: 'Diagrama editable', accept: { 'application/json': ['.json'] } }] })
      const name = await writeFile(handle, diagram)
      await handleGuardado(handle, true)
      return name
    }
  }
  return writeFile(handle, diagram)
}
export async function saveDiagramFileAs(diagram) {
  if (typeof window.showSaveFilePicker !== 'function') {
    const error = new Error('Este navegador no permite asociar un archivo para autoguardado.')
    error.code = 'FILE_SYSTEM_ACCESS_UNSUPPORTED'
    throw error
  }
  const handle = await window.showSaveFilePicker({ suggestedName: nombreArchivo(diagram?.name || 'diagrama', 'json'), types: [{ description: 'Proyecto de diagrama', accept: { 'application/json': ['.json'] } }] })
  const name = await writeFile(handle, diagram)
  await handleGuardado(handle, true)
  return name
}
export async function clearDiagramFileHandle() {
  const db = await openDb()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite')
    tx.objectStore(STORE).delete(KEY)
    tx.oncomplete = () => { db.close(); resolve() }
    tx.onerror = () => { db.close(); reject(tx.error || new Error('No se pudo desvincular el archivo anterior.')) }
  })
}
export async function setDiagramFileHandle(handle) {
  if (!handle) throw new Error('No se recibió un archivo de proyecto válido.')
  await handleGuardado(handle, true)
}
export function saveLocalDiagram(diagram) {
  try {
    localStorage.setItem(LOCAL_DIAGRAM_KEY, jsonDiagram(diagram))
    return true
  } catch (error) {
    console.error('[DIAGRAMA › COPIA LOCAL] No se pudo guardar:', error)
    return false
  }
}
export function saveNamedDiagram(diagram) {
  try {
    const saved = JSON.parse(localStorage.getItem(LOCAL_PROJECTS_KEY) || '{}')
    saved[diagram.id] = { diagram, savedAt: new Date().toISOString() }
    const entries = Object.entries(saved).sort((a, b) => b[1].savedAt.localeCompare(a[1].savedAt)).slice(0, 30)
    localStorage.setItem(LOCAL_PROJECTS_KEY, JSON.stringify(Object.fromEntries(entries)))
    return true
  } catch (error) {
    console.error('[DIAGRAMA › PROYECTOS DEL NAVEGADOR] No se pudo guardar la copia:', error)
    throw new Error('No se pudo guardar la copia local. Libera espacio del navegador o guarda un archivo JSON.')
  }
}
export function listNamedDiagrams() {
  try { return JSON.parse(localStorage.getItem(LOCAL_PROJECTS_KEY) || '{}') }
  catch (error) { console.error('[DIAGRAMA › PROYECTOS DEL NAVEGADOR] No se pudieron leer las copias:', error); return {} }
}
export function removeNamedDiagram(id) {
  const saved = listNamedDiagrams()
  delete saved[id]
  localStorage.setItem(LOCAL_PROJECTS_KEY, JSON.stringify(saved))
}
export function loadLocalDiagram() {
  try {
    const text = localStorage.getItem(LOCAL_DIAGRAM_KEY)
    if (!text) return null
    const saved = JSON.parse(text)
    if (saved?.format === FORMAT && saved?.version === 1 && saved?.diagram) return sanitizeDiagram(migrateDiagramNodeTypes(saved.diagram))
    return diagramaDesdeJson(text)
  } catch (error) {
    console.error('[DIAGRAMA › COPIA LOCAL] No se pudo recuperar el proyecto:', error)
    return null
  }
}
export async function pickDiagramFile() {
  if (typeof window.showOpenFilePicker !== 'function') {
    const error = new Error('Este navegador no permite seleccionar un archivo con acceso directo.')
    error.code = 'FILE_SYSTEM_ACCESS_UNSUPPORTED'
    throw error
  }
  const [handle] = await window.showOpenFilePicker({ multiple: false, types: [{ description: 'Proyecto de diagrama', accept: { 'application/json': ['.json'] } }] })
  if (!handle) throw new Error('No se seleccionó ningún archivo.')
  const file = await handle.getFile()
  if (file.size > 25 * 1024 * 1024) throw new Error('El proyecto supera el límite de 25 MB.')
  return { diagram: diagramaDesdeJson(await file.text()), fileName: handle.name, handle }
}
export async function autoSaveDiagramFile(diagram) {
  const handle = await handleGuardado()
  if (!handle) return { saved: false, reason: 'no-file' }
  if (await handle.queryPermission({ mode: 'readwrite' }) !== 'granted') return { saved: false, reason: 'permission' }
  return { saved: true, name: await writeFile(handle, diagram) }
}
export function diagramaDesdeJson(text) {
  let data
  try { data = JSON.parse(String(text || '')) } catch { throw new Error('El archivo JSON no es válido.') }
  let rawDiagram = null
  if ([FORMAT, LEGACY_FORMAT].includes(data?.format) && data?.version === 1 && data?.diagram) {
    rawDiagram = data.diagram
  } else if ([LEGACY_DESIGNER_FILE_FORMAT, 'RVMIA-disenador-vistas'].includes(data?.format) && data?.version === 2 && Array.isArray(data?.project?.frames)) {
    rawDiagram = projectToDiagram(data.project)
  } else if (isStackInterchange(data) && data?.diagram) {
    rawDiagram = data.diagram
  } else if (Array.isArray(data?.frames)) {
    rawDiagram = projectToDiagram(data)
  }
  if (!rawDiagram) throw new Error('El JSON no corresponde a un diagrama ni a un proyecto de vistas compatible.')
  const diagram = sanitizeDiagram(migrateDiagramNodeTypes(rawDiagram))
  if (!diagram.nodes.length) throw new Error('El JSON no contiene pantallas o nodos válidos para importar.')
  return diagram
}
export function jsonBlob(diagram) { return textoABlob(jsonDiagram(diagram), 'application/json;charset=utf-8') }

