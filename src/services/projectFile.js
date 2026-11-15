// SERVICIO: archivo de proyecto local con File System Access API e IndexedDB.
import { fromJson, toJson } from './exportJson.js'
import { slug } from './files.js'
const DB_NAME = 'disenador-vistas-local-files'
const STORE = 'handles'
const HANDLE_KEY = 'current-project'
function openDb() {
  return new Promise((resolve, reject) => {
    if (!globalThis.indexedDB) return reject(new Error('Este navegador no permite recordar el archivo local.'))
    const request = indexedDB.open(DB_NAME, 1)
    request.onupgradeneeded = () => request.result.createObjectStore(STORE)
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error || new Error('No se pudo abrir el almacenamiento local de archivos.'))
  })
}
async function storeHandle(handle) {
  const db = await openDb()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite')
    tx.objectStore(STORE).put(handle, HANDLE_KEY)
    tx.oncomplete = () => { db.close(); resolve() }
    tx.onerror = () => { db.close(); reject(tx.error || new Error('No se pudo recordar el archivo.')) }
  })
}
export async function setProjectFileHandle(handle) {
  if (!handle) throw new Error('No se recibió un archivo de proyecto válido.')
  await storeHandle(handle)
}
export async function clearProjectFileHandle() {
  const db = await openDb()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite')
    tx.objectStore(STORE).delete(HANDLE_KEY)
    tx.oncomplete = () => { db.close(); resolve() }
    tx.onerror = () => { db.close(); reject(tx.error || new Error('No se pudo desvincular el archivo anterior.')) }
    tx.onabort = () => { db.close(); reject(tx.error || new Error('Se canceló la desvinculación del archivo anterior.')) }
  })
}
export async function pickProjectFile() {
  if (typeof window.showOpenFilePicker !== 'function') {
    const error = new Error('Este navegador no permite abrir archivos con acceso directo.')
    error.code = 'FILE_SYSTEM_ACCESS_UNSUPPORTED'
    throw error
  }
  const [handle] = await window.showOpenFilePicker({
    multiple: false,
    types: [{ description: 'Proyecto Stack Apps', accept: { 'application/json': ['.json'] } }],
  })
  if (!handle) throw new Error('No se seleccionó ningún archivo.')
  const file = await handle.getFile()
  if (file.size > 25 * 1024 * 1024) throw new Error('El proyecto supera el límite de 25 MB.')
  const project = fromJson(await file.text())
  return { project, fileName: handle.name, handle }
}
export async function getProjectFileHandle() {
  const db = await openDb()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readonly')
    const request = tx.objectStore(STORE).get(HANDLE_KEY)
    request.onsuccess = () => { const handle = request.result || null; db.close(); resolve(handle) }
    request.onerror = () => { db.close(); reject(request.error || new Error('No se pudo recuperar el archivo guardado.')) }
  })
}
async function writeHandle(handle, project) {
  const writable = await handle.createWritable()
  try { await writable.write(toJson(project)); await writable.close() }
  catch (error) {
    try { await writable.abort() } catch (abortError) { console.error('[ARCHIVO › CANCELAR ESCRITURA]', abortError) }
    throw error
  }
  return handle.name
}
export async function saveProjectFile(project) {
  if (typeof window.showSaveFilePicker !== 'function') {
    const error = new Error('Este navegador no puede actualizar archivos locales automáticamente.')
    error.code = 'FILE_SYSTEM_ACCESS_UNSUPPORTED'
    throw error
  }
  let handle = await getProjectFileHandle()
  if (!handle) {
    handle = await window.showSaveFilePicker({ suggestedName: slug(project?.name) + '.json', types: [{ description: 'Proyecto del Diseñador', accept: { 'application/json': ['.json'] } }] })
    const fileName = await writeHandle(handle, project)
    await storeHandle(handle)
    return fileName
  } else {
    let permission = await handle.queryPermission({ mode: 'readwrite' })
    if (permission !== 'granted') permission = await handle.requestPermission({ mode: 'readwrite' })
    if (permission !== 'granted') {
      handle = await window.showSaveFilePicker({ suggestedName: slug(project?.name) + '.json', types: [{ description: 'Proyecto del Diseñador', accept: { 'application/json': ['.json'] } }] })
      const fileName = await writeHandle(handle, project)
      await storeHandle(handle)
      return fileName
    }
  }
  return writeHandle(handle, project)
}
export async function saveProjectFileAs(project) {
  if (typeof window.showSaveFilePicker !== 'function') {
    const error = new Error('Este navegador no permite elegir una ruta de archivo local.')
    error.code = 'FILE_SYSTEM_ACCESS_UNSUPPORTED'
    throw error
  }
  const handle = await window.showSaveFilePicker({
    suggestedName: slug(project?.name) + '.json',
    types: [{ description: 'Proyecto Stack Apps', accept: { 'application/json': ['.json'] } }],
  })
  const fileName = await writeHandle(handle, project)
  await storeHandle(handle)
  return fileName
}

export async function autoSaveProjectFile(project) {
  const handle = await getProjectFileHandle()
  if (!handle) return { saved: false, reason: 'no-file' }
  if (await handle.queryPermission({ mode: 'readwrite' }) !== 'granted') return { saved: false, reason: 'permission' }
  return { saved: true, name: await writeHandle(handle, project) }
}
