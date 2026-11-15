// IE/A01: CONTROLADOR de importar/exportar del editor. Llama a los exportadores, descarga el archivo,
// avisa el resultado y, al importar, prepara la vista previa para confirmar el reemplazo.
import { useCallback, useEffect, useRef, useState } from 'react'
import { descargarBlob } from '@diagramador/core/services/export/download.js'
import { leerLibro } from '@diagramador/core/services/export/excel.js'
import { actions } from '@diagramador/core/store/actions.js'
import { createDiagram } from '@diagramador/core/model/diagram.js'
import { useToast } from '@diagramador/ui/useToast.js'
import { EXPORTADORES, exportarPlantillaExcel } from '../export/diagramExport.js'
import { diagramaDesdeLibro } from '../export/diagramImport.js'
import { diagramaDesdeHtml } from '../export/htmlImport.js'
import { autoSaveDiagramFile, clearDiagramFileHandle, diagramaDesdeJson, jsonBlob, pickDiagramFile, saveDiagramFile, saveDiagramFileAs, saveLocalDiagram, saveNamedDiagram, setDiagramFileHandle } from '../export/localDiagramFile.js'

const TAG = '[EDITOR › IMPORTAR/EXPORTAR]'
export const FORMATOS = Object.freeze({ json: 'JSON editable', png: 'PNG', pdf: 'PDF', html: 'HTML editable', excel: 'Excel' })

export function useDiagramTransfer({ diagram, dispatch, onAddComponent }) {
  const toast = useToast()
  const [ocupado, setOcupado] = useState(null) // formato en curso
  const [previa, setPrevia] = useState(null) // { diagram, errores, archivo }
  const [saveStatus, setSaveStatus] = useState('Copia local del navegador activa')
  const diagramRef = useRef(diagram)
  useEffect(() => { diagramRef.current = diagram; setSaveStatus('Cambios locales pendientes') }, [diagram])

  useEffect(() => {
    const timer = setTimeout(() => {
      if (saveLocalDiagram(diagram)) setSaveStatus('Copia local actualizada · navegador')
      else setSaveStatus('Error de copia local · exporta una copia JSON')
    }, 350)
    return () => clearTimeout(timer)
  }, [diagram])

  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const result = await autoSaveDiagramFile(diagramRef.current)
        if (result.saved) setSaveStatus('Archivo actualizado · ' + new Date().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' }))
        else if (result.reason === 'permission') setSaveStatus('Permiso pendiente · pulsa Guardar diagrama')
        else setSaveStatus('Copia local del navegador activa')
      } catch (error) { console.error('[DIAGRAMA › AUTOGUARDAR CADA MINUTO]', error); setSaveStatus('Error de archivo · pulsa Guardar diagrama') }
    }, 60_000)
    return () => clearInterval(interval)
  }, [])

  const exportar = useCallback(
    async (formato) => {
      const fn = EXPORTADORES[formato]
      if (!fn) return
      setOcupado(formato)
      const inicio = performance.now()
      try {
        const { blob, nombre } = await fn(diagram)
        descargarBlob(blob, nombre)
        console.log(`${TAG} exportó «${diagram.name}» a ${FORMATOS[formato]} (${Math.round(blob.size / 1024)} KB, ${Math.round(performance.now() - inicio)} ms)`)
        toast.success(`Descargado: ${nombre}`)
      } catch (error) {
        console.error(`${TAG} No se pudo exportar a ${FORMATOS[formato]}:`, error)
        toast.error(error?.message || `No se pudo exportar a ${FORMATOS[formato]}`)
      } finally {
        setOcupado(null)
      }
    },
    [diagram, toast],
  )

  const guardarDiagrama = useCallback(async () => {
    setOcupado('guardando')
    try {
      const nombre = await saveDiagramFile(diagramRef.current)
      setSaveStatus('Guardado · ' + new Date().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' }))
      toast.success('Diagrama guardado en ' + nombre + '; se actualizará cada minuto.')
    } catch (error) {
      if (error?.name === 'AbortError') return
      if (error?.code === 'FILE_SYSTEM_ACCESS_UNSUPPORTED') {
        descargarBlob(jsonBlob(diagramRef.current), (diagramRef.current.name || 'diagrama') + '.json')
        setSaveStatus('Descargado · copia local del navegador activa')
        toast.warning('Se descargó un JSON. Este navegador no permite actualizarlo automáticamente.')
        return
      }
      console.error('[DIAGRAMA › GUARDAR ARCHIVO]', error)
      setSaveStatus('Error de archivo · pulsa Guardar diagrama')
      toast.error(error?.message || 'No se pudo guardar el diagrama local.')
    } finally { setOcupado(null) }
  }, [toast])

  const guardarDiagramaComo = useCallback(async () => {
    setOcupado('guardando')
    try {
      const nombre = await saveDiagramFileAs(diagramRef.current)
      setSaveStatus('Guardado · ' + new Date().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' }))
      toast.success('Proyecto guardado como ' + nombre + '; el autoguardado seguirá ese archivo.')
    } catch (error) {
      if (error?.name === 'AbortError') return
      if (error?.code === 'FILE_SYSTEM_ACCESS_UNSUPPORTED') {
        descargarBlob(jsonBlob(diagramRef.current), (diagramRef.current.name || 'diagrama') + '.json')
        toast.warning('Se descargó un JSON. El proyecto continúa guardado localmente en este navegador.')
        return
      }
      console.error('[DIAGRAMA › GUARDAR COMO]', error)
      toast.error(error?.message || 'No se pudo guardar el proyecto como archivo.')
    } finally { setOcupado(null) }
  }, [toast])

  const guardarCopiaLocal = useCallback(() => {
    try {
      saveNamedDiagram(diagramRef.current)
      toast.success(`Copia «${diagramRef.current.name}» guardada en este navegador.`)
      return true
    } catch (error) {
      console.error('[DIAGRAMA › COPIA EN NAVEGADOR]', error)
      toast.error(error?.message || 'No se pudo guardar la copia local.')
      return false
    }
  }, [toast])

  const crearProyecto = useCallback(async (name) => {
    const normalizedName = String(name || '').trim()
    if (!normalizedName) {
      toast.warning('Escribe un nombre para el proyecto.')
      return false
    }
    try { saveNamedDiagram(diagramRef.current) }
    catch (error) { toast.error(error.message || 'No se pudo respaldar el diagrama actual.'); return false }
    try { await clearDiagramFileHandle() }
    catch (error) { console.error('[DIAGRAMA › NUEVO PROYECTO] No se pudo desvincular el archivo anterior:', error) }
    dispatch(actions.replaceDiagram(createDiagram({ name: normalizedName })))
    toast.success(`Proyecto «${normalizedName}» creado. El anterior quedó en proyectos guardados de este navegador.`)
    return true
  }, [dispatch, toast])

  const abrirCopiaLocal = useCallback(async (savedDiagram) => {
    if (!savedDiagram) return false
    try { saveNamedDiagram(diagramRef.current) }
    catch (error) { toast.error(error.message || 'No se pudo respaldar el proyecto actual.'); return false }
    try { await clearDiagramFileHandle() }
    catch (error) { console.error('[DIAGRAMA › ABRIR COPIA LOCAL] No se pudo desvincular archivo:', error) }
    dispatch(actions.replaceDiagram(savedDiagram))
    toast.success(`Proyecto «${savedDiagram.name}» abierto desde este navegador.`)
    return true
  }, [dispatch, toast])

  const abrirProyecto = useCallback(async () => {
    setOcupado('importar')
    try {
      const result = await pickDiagramFile()
      setPrevia({ diagram: result.diagram, errores: [], archivo: result.fileName, fileHandle: result.handle })
      return true
    } catch (error) {
      if (error?.code === 'FILE_SYSTEM_ACCESS_UNSUPPORTED') return false
      if (error?.name !== 'AbortError' && error?.code !== 'FILE_SYSTEM_ACCESS_UNSUPPORTED') {
        console.error('[DIAGRAMA › ABRIR PROYECTO]', error)
        toast.error(error?.message || 'No se pudo abrir el proyecto.')
      }
    } finally { setOcupado(null) }
  }, [toast])

  const descargarPlantilla = useCallback(async () => {
    setOcupado('plantilla')
    try {
      const { blob, nombre } = await exportarPlantillaExcel()
      descargarBlob(blob, nombre)
    } catch (error) {
      console.error(`${TAG} plantilla:`, error)
      toast.error('No se pudo generar la plantilla')
    } finally {
      setOcupado(null)
    }
  }, [toast])

  /** Lee Excel o HTML editable; el usuario confirma el reemplazo desde la vista previa. */
  const leerArchivo = useCallback(
    async (file) => {
      if (!file) return
      setOcupado('importar')
      try {
        const esHtml = /\.html?$/i.test(file.name) || file.type === 'text/html'
        const esJson = /\.json$/i.test(file.name) || file.type === 'application/json'
        const resultado = esHtml
          ? { diagram: diagramaDesdeHtml(await file.text()), errores: [] }
          : esJson
            ? { diagram: diagramaDesdeJson(await file.text()), errores: [] }
            : diagramaDesdeLibro(await leerLibro(file))
        if (!resultado.diagram || resultado.diagram.nodes.length === 0) {
          toast.error(resultado.errores[0]?.motivo || 'El archivo no tiene nodos válidos')
          if (resultado.errores.length) console.warn(`${TAG} filas descartadas:`, resultado.errores)
          return
        }
        setPrevia({ ...resultado, archivo: file.name, fileHandle: null, esJson })
      } catch (error) {
        console.error(`${TAG} No se pudo importar:`, error)
        toast.error(error?.message || 'No se pudo importar')
      } finally { setOcupado(null) }
    }, [toast],
  )

  /** Valida texto JSON pegado y lo prepara en la misma vista previa que los archivos. */
  const leerJsonPegado = useCallback(async (text) => {
    const contenido = String(text || '')
    if (!contenido.trim()) {
      toast.warning('Pega el contenido JSON del diagrama.')
      return false
    }
    if (new Blob([contenido]).size > 25 * 1024 * 1024) {
      toast.error('El JSON supera el límite de 25 MB.')
      return false
    }
    setOcupado('importar')
    try {
      const diagram = diagramaDesdeJson(contenido)
      setPrevia({ diagram, errores: [], archivo: 'JSON pegado', fileHandle: null, esJson: true })
      return true
    } catch (error) {
      console.error(`${TAG} No se pudo importar el JSON pegado:`, error)
      toast.error(error?.message || 'El texto pegado no es un diagrama JSON compatible.')
      return false
    } finally {
      setOcupado(null)
    }
  }, [toast])

  const confirmarImportacion = useCallback(async () => {
    if (!previa?.diagram) return
    try { saveNamedDiagram(diagramRef.current) }
    catch (error) { toast.error(error.message || 'No se pudo respaldar el proyecto actual.'); return }
    try {
      if (previa.fileHandle) await setDiagramFileHandle(previa.fileHandle)
      else await clearDiagramFileHandle()
    } catch (error) { console.error('[DIAGRAMA › VINCULAR PROYECTO]', error) }
    dispatch(actions.replaceDiagram(previa.diagram))
    console.log(`${TAG} importó «${previa.diagram.name}» desde ${previa.archivo}: ${previa.diagram.nodes.length} nodos, ${previa.diagram.edges.length} conexiones, ${previa.errores.length} filas descartadas`)
    toast.success(`Importado: ${previa.diagram.nodes.length} nodos y ${previa.diagram.edges.length} conexiones (Ctrl+Z para deshacer)`)
    setPrevia(null)
  }, [dispatch, previa, toast])

  const agregarComponente = useCallback(() => {
    if (!previa?.diagram || !previa.esJson || typeof onAddComponent !== 'function') return
    try {
      const agregado = onAddComponent(previa.diagram)
      if (!agregado) throw new Error('No fue posible insertar el componente.')
      toast.success(`Componente agregado: ${previa.diagram.nodes.length} nodos y ${previa.diagram.edges.length} conexiones`)
      setPrevia(null)
    } catch (error) {
      console.error(`${TAG} No se pudo agregar el componente JSON:`, error)
      toast.error(error?.message || 'No se pudo agregar el componente')
    }
  }, [onAddComponent, previa, toast])

  return { exportar, descargarPlantilla, leerArchivo, leerJsonPegado, guardarDiagrama, guardarDiagramaComo, guardarCopiaLocal, crearProyecto, abrirProyecto, abrirCopiaLocal, saveStatus, previa, cancelarImportacion: () => setPrevia(null), confirmarImportacion, agregarComponente, ocupado }
}
