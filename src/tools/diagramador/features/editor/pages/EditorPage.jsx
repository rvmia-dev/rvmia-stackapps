// A05 → IE/A01: página del editor = CONTROLADOR de composición. Une el store (modelo),
// los hooks controladores y las vistas (lienzo, paleta, inspector, barra).
// IE/A02 agrega importación de HTML editable y conserva ida/vuelta HTML/Excel con useDiagramTransfer, y encuadra
// el diagrama cuando cambia (importación). El resto no cambia.
import { useCallback, useEffect, useRef, useState } from 'react'
import AppShell from '@diagramador/app/layout/AppShell.jsx'
import { BREAKPOINTS, GRID } from '@diagramador/config/constants.js'
import { useCanvasController } from '@diagramador/core/controllers/useCanvasController.js'
import { useKeyboardShortcuts } from '@diagramador/core/controllers/useKeyboardShortcuts.js'
import { useMediaQuery } from '@diagramador/core/controllers/useMediaQuery.js'
import { useViewport } from '@diagramador/core/controllers/useViewport.js'
import { createEdge, createNode } from '@diagramador/core/model/diagram.js'
import { createId } from '@diagramador/core/model/id.js'
import { calculateAutoLayout } from '@diagramador/core/model/autoLayout.js'
import { snap } from '@diagramador/core/model/geometry.js'
import { diagramBounds } from '@diagramador/core/model/operations.js'
import { nodeRect } from '@diagramador/core/model/ports.js'
import { actions } from '@diagramador/core/store/actions.js'
import { useEditorDispatch, useEditorState } from '@diagramador/core/store/useEditor.js'
import { selectCanRedo, selectCanUndo, selectHasSelection, selectSingleSelected } from '@diagramador/core/store/selectors.js'
import { getShape } from '@diagramador/shapes/registry.js'
import SidePanel from '@diagramador/ui/SidePanel.jsx'
import Canvas from '../components/Canvas.jsx'
import CanvasSearch from '../components/CanvasSearch.jsx'
import ImportPreviewModal from '../components/ImportPreviewModal.jsx'
import Inspector from '../components/Inspector.jsx'
import Palette, { SHAPE_MIME } from '../components/Palette.jsx'
import Toolbar from '../components/Toolbar.jsx'
import TransferMenu from '../components/TransferMenu.jsx'
import ZoomControls from '../components/ZoomControls.jsx'
import { useDiagramTransfer } from '../hooks/useDiagramTransfer.js'
import styles from '../editor.module.css'

const readPreference = (key, fallback) => {
  try {
    const raw = window.localStorage.getItem(`df:settings:${key}`)
    return raw === null ? fallback : JSON.parse(raw)
  } catch (error) {
    console.error('[EDITOR › CONFIGURACIÓN] No se pudo leer una preferencia:', key, error)
    return fallback
  }
}

export default function EditorPage() {
  const state = useEditorState()
  const dispatch = useEditorDispatch()
  const diagram = state.present
  const isDesktop = useMediaQuery(`(min-width: ${BREAKPOINTS.tablet}px)`)
  const [paletteVisible, setPaletteVisible] = useState(true)
  const [inspectorVisible, setInspectorVisible] = useState(true)
  const [mobilePanel, setMobilePanel] = useState(null)
  const [paletteWidth, setPaletteWidth] = useState(264)
  const [inspectorWidth, setInspectorWidth] = useState(304)
  const [focusMode, setFocusMode] = useState(false)
  const [activeTool, setActiveTool] = useState('select')
  const [snapToGrid, setSnapToGrid] = useState(() => readPreference('snapToGrid', false))
  const [showGrid, setShowGrid] = useState(() => readPreference('showGrid', true))
  const [gridSize, setGridSize] = useState(() => {
    const value = Number(readPreference('gridSize', GRID.size))
    return Number.isFinite(value) ? Math.max(8, Math.min(64, value)) : GRID.size
  })
  const [canvasTheme, setCanvasTheme] = useState(() => {
    const value = readPreference('canvasTheme', 'graphite')
    return ['graphite', 'blueprint', 'light'].includes(value) ? value : 'graphite'
  })
  const [clipboardReady, setClipboardReady] = useState(false)
  const clipboard = useRef(null)
  const pasteSequence = useRef(0)

  const canvasRef = useRef(null)
  const vp = useViewport(canvasRef)
  const placeText = useCallback((point) => {
    try {
      const node = createNode('forms.text-block', point, { label: 'Título', textContent: '', isEditing: true })
      if (node) {
        dispatch(actions.addNode(node))
        dispatch(actions.setSelection([node.id], []))
      }
    } catch (error) { console.error('[EDITOR › HERRAMIENTA TEXTO] No se pudo colocar el texto:', error) }
  }, [dispatch])
  const updateCanvasText = useCallback((id, textContent) => dispatch(actions.updateNodeData(id, { textContent, label: textContent.split('\n')[0]?.slice(0, 40) || 'Título' }, true)), [dispatch])
  const finishCanvasText = useCallback((id) => dispatch(actions.updateNodeData(id, { isEditing: false }, true)), [dispatch])
  const checkpointCanvasText = useCallback(() => dispatch(actions.checkpoint()), [dispatch])
  const { handlers, draft, marquee, drawingDraft, alignmentGuides } = useCanvasController({ state, dispatch, vp, tool: activeTool, snapToGrid, gridSize, onTextPlace: placeText })

  useEffect(() => {
    try {
      window.localStorage.setItem('df:settings:snapToGrid', JSON.stringify(snapToGrid))
      window.localStorage.setItem('df:settings:showGrid', JSON.stringify(showGrid))
      window.localStorage.setItem('df:settings:gridSize', JSON.stringify(gridSize))
      window.localStorage.setItem('df:settings:canvasTheme', JSON.stringify(canvasTheme))
    } catch (error) { console.error('[EDITOR › CONFIGURACIÓN] No se pudieron guardar las preferencias:', error) }
  }, [canvasTheme, gridSize, showGrid, snapToGrid])

  const fitView = useCallback(() => {
    const bounds = diagramBounds(diagram)
    if (bounds) vp.fitTo(bounds)
  }, [diagram, vp])

  // Encuadre inicial cuando el lienzo ya tiene tamaño
  const fitted = useRef(false)
  useEffect(() => {
    if (fitted.current || vp.size.width === 0) return
    fitted.current = true
    fitView()
  }, [vp.size.width, fitView])

  const copySelection = useCallback(() => {
    const selectedIds = new Set(state.selection.nodes)
    const selectedEdges = new Set(state.selection.edges)
    const nodes = diagram.nodes.filter((node) => selectedIds.has(node.id))
    if (!nodes.length && !selectedEdges.size) return false
    const edges = diagram.edges.filter((edge) => selectedEdges.has(edge.id) || (selectedIds.has(edge.source) && selectedIds.has(edge.target)))
    clipboard.current = { nodes, edges }
    pasteSequence.current = 0
    setClipboardReady(true)
    return true
  }, [diagram, state.selection])

  const pasteSelection = useCallback(() => {
    const source = clipboard.current
    if (!source || (!source.nodes.length && !source.edges.length)) return false
    const offset = ((pasteSequence.current % 8) + 1) * 24
    const ids = new Map(source.nodes.map((node) => [node.id, createId('node')]))
    const groups = new Map()
    const nodes = source.nodes.map((node) => {
      const groupId = node.data?.groupId
      if (groupId && !groups.has(groupId)) groups.set(groupId, createId('group'))
      return { ...node, id: ids.get(node.id), position: { x: node.position.x + offset, y: node.position.y + offset }, data: { ...node.data, ...(groupId ? { groupId: groups.get(groupId) } : {}) } }
    })
    const edges = source.edges.filter((edge) => ids.has(edge.source) && ids.has(edge.target)).map((edge) => ({ ...edge, id: createId('edge'), source: ids.get(edge.source), target: ids.get(edge.target), data: { ...edge.data } }))
    if (!nodes.length && !edges.length) return false
    pasteSequence.current += 1
    dispatch(actions.addElements(nodes, edges))
    return true
  }, [dispatch])

  const groupSelection = useCallback(() => {
    if (state.selection.nodes.length < 2) return false
    dispatch(actions.groupNodes(state.selection.nodes, createId('group')))
    return true
  }, [dispatch, state.selection.nodes])

  const ungroupSelection = useCallback(() => {
    const selectedIds = new Set(state.selection.nodes)
    const selectedGroups = new Set(diagram.nodes.filter((node) => selectedIds.has(node.id) && node.data?.groupId).map((node) => node.data.groupId))
    if (!selectedGroups.size) return false
    const ids = diagram.nodes.filter((node) => selectedIds.has(node.id) || selectedGroups.has(node.data?.groupId)).map((node) => node.id)
    dispatch(actions.ungroupNodes(ids))
    return true
  }, [diagram.nodes, dispatch, state.selection.nodes])

  const alignSelection = useCallback((axis) => {
    const selected = diagram.nodes.filter((node) => state.selection.nodes.includes(node.id))
    if (selected.length < 2) return false
    const rects = selected.map((node) => ({ node, rect: nodeRect(node) }))
    const target = Math.min(...rects.map(({ rect }) => axis === 'x' ? rect.x : rect.y))
    const positions = Object.fromEntries(rects.map(({ node, rect }) => [node.id, { x: axis === 'x' ? target : rect.x, y: axis === 'y' ? target : rect.y }]))
    dispatch(actions.moveNodes(positions, false))
    return true
  }, [diagram.nodes, dispatch, state.selection.nodes])

  const distributeSelection = useCallback(() => {
    const selected = diagram.nodes.map((node) => ({ node, rect: nodeRect(node) })).filter(({ node }) => state.selection.nodes.includes(node.id)).sort((a, b) => a.rect.x - b.rect.x)
    if (selected.length < 3) return false
    const totalWidth = selected.reduce((sum, item) => sum + item.rect.width, 0)
    const gap = (selected[selected.length - 1].rect.x + selected[selected.length - 1].rect.width - selected[0].rect.x - totalWidth) / (selected.length - 1)
    let x = selected[0].rect.x
    const positions = {}
    selected.forEach(({ node, rect }) => { positions[node.id] = { x, y: rect.y }; x += rect.width + gap })
    dispatch(actions.moveNodes(positions, false))
    return true
  }, [diagram.nodes, dispatch, state.selection.nodes])

  const beautifyDiagram = useCallback(() => {
    try {
      if (diagram.nodes.length < 2) return false
      const { positions, edgeData } = calculateAutoLayout(diagram)
      const changedPositions = diagram.nodes.some((node) => {
        const position = positions[node.id]
        return position && (Math.abs(position.x - node.position.x) > 0.5 || Math.abs(position.y - node.position.y) > 0.5)
      })
      const changedEdges = diagram.edges.filter((edge) => {
        const next = edgeData[edge.id]
        if (!next) return false
        return ['route', 'waypoints', 'curveOffsets', 'routeVertices'].some((key) => (
          JSON.stringify(edge.data?.[key] ?? null) !== JSON.stringify(next[key] ?? null)
        ))
      })
      if (!changedPositions && !changedEdges.length) return false

      const laidOutNodes = diagram.nodes.map((node) => ({ ...node, position: positions[node.id] || node.position }))
      dispatch(actions.checkpoint())
      if (changedPositions) dispatch(actions.moveNodes(positions, true))
      changedEdges.forEach((edge) => dispatch(actions.updateEdgeData(edge.id, edgeData[edge.id], true)))
      const bounds = diagramBounds({ ...diagram, nodes: laidOutNodes })
      const routePoints = changedEdges.flatMap((edge) => edgeData[edge.id]?.routeVertices || [])
      if (bounds && routePoints.length) {
        const routeBottom = Math.max(...routePoints.map((point) => point.y)) + 48
        bounds.height = Math.max(bounds.height, routeBottom - bounds.y)
      }
      if (bounds) vp.fitTo(bounds)
      return true
    } catch (error) {
      console.error('[EDITOR › BEAUTIFY] No se pudo ordenar el diagrama:', error)
      return false
    }
  }, [diagram, dispatch, vp])

  useKeyboardShortcuts({ dispatch, onFit: fitView, onCopy: copySelection, onPaste: pasteSelection, onGroup: groupSelection, onUngroup: ungroupSelection })

  useEffect(() => {
    const pasteImage = async (event) => {
      const items = Array.from(event.clipboardData?.items || [])
      const imageItem = items.find((item) => item.type?.startsWith('image/'))
      if (!imageItem) return
      const target = event.target
      if (target instanceof HTMLElement && (target.isContentEditable || ['INPUT', 'TEXTAREA'].includes(target.tagName))) return
      event.preventDefault()
      try {
        const file = imageItem.getAsFile()
        if (!file) throw new Error('El portapapeles no entregó un archivo de imagen.')
        const imageData = await new Promise((resolve, reject) => {
          const reader = new FileReader()
          reader.onload = () => resolve(String(reader.result || ''))
          reader.onerror = () => reject(reader.error || new Error('No se pudo leer la imagen del portapapeles.'))
          reader.readAsDataURL(file)
        })
        const center = vp.visibleCenterWorld()
        const node = createNode('forms.image', { x: center.x - 120, y: center.y - 80 }, { imageData, label: file.name || 'Imagen pegada' })
        if (!node) throw new Error('No se pudo crear el nodo de imagen.')
        dispatch(actions.addNode(node))
        dispatch(actions.setSelection([node.id], []))
      } catch (error) {
        console.error('[EDITOR › PEGAR IMAGEN] No se pudo insertar la imagen:', error)
      }
    }
    window.addEventListener('paste', pasteImage)
    return () => window.removeEventListener('paste', pasteImage)
  }, [dispatch, vp])

  // IE/A01: al importar (cambia el id del diagrama) se encuadra el nuevo contenido.
  const diagramId = useRef(diagram.id)
  useEffect(() => {
    if (diagramId.current === diagram.id) return
    diagramId.current = diagram.id
    fitView()
  }, [diagram.id, fitView])

  const agregarComponenteImportado = useCallback((componente) => {
    try {
      if (!Array.isArray(componente?.nodes) || componente.nodes.length === 0) return false
      const bounds = diagramBounds(componente)
      if (!bounds) return false
      const center = vp.visibleCenterWorld()
      const offsetX = center.x - (bounds.x + bounds.width / 2)
      const offsetY = center.y - (bounds.y + bounds.height / 2)
      const ids = new Map(componente.nodes.map((node) => [node.id, createId('node')]))
      const groups = new Map()
      const nodes = componente.nodes.map((node) => {
        const group = node.data?.groupId
        if (group && !groups.has(group)) groups.set(group, createId('group'))
        return { ...node, id: ids.get(node.id), position: { x: node.position.x + offsetX, y: node.position.y + offsetY }, data: { ...node.data, ...(group ? { groupId: groups.get(group) } : {}) } }
      })
      const edges = (Array.isArray(componente.edges) ? componente.edges : []).filter((edge) => ids.has(edge.source) && ids.has(edge.target)).map((edge) => ({ ...edge, id: createId('edge'), source: ids.get(edge.source), target: ids.get(edge.target), data: { ...edge.data } }))
      if (!nodes.length) return false
      dispatch(actions.addElements(nodes, edges))
      dispatch(actions.setSelection(nodes.map((node) => node.id), edges.map((edge) => edge.id)))
      return true
    } catch (error) {
      console.error('[EDITOR › IMPORTAR COMPONENTE] No se pudo insertar el componente:', error)
      throw error
    }
  }, [dispatch, vp])
  const transfer = useDiagramTransfer({ diagram, dispatch, onAddComponent: agregarComponenteImportado })

  /** Agrega un nodo centrado en un punto del mundo (ajustado a la cuadrícula). */
  const addNodeAt = useCallback(
    (type, worldPoint) => {
      const shape = getShape(type)
      if (!shape) {
        console.error('[EDITOR › PALETA] Tipo de figura desconocido:', type)
        return
      }
      const position = {
        x: snapToGrid ? snap(worldPoint.x - shape.size.width / 2, gridSize) : worldPoint.x - shape.size.width / 2,
        y: snapToGrid ? snap(worldPoint.y - shape.size.height / 2, gridSize) : worldPoint.y - shape.size.height / 2,
      }
      const node = createNode(type, position)
      if (node) dispatch(actions.addNode(node))
    },
    [dispatch, gridSize, snapToGrid],
  )

  const handlePaletteAdd = useCallback(
    (type) => {
      // Cascada: cada nodo nuevo se corre un poco para no quedar encima del anterior
      const offset = (diagram.nodes.length % 6) * gridSize
      const c = vp.visibleCenterWorld()
      addNodeAt(type, { x: c.x + offset, y: c.y + offset })
      if (!isDesktop) setMobilePanel(null)
    },
    [addNodeAt, diagram.nodes.length, gridSize, isDesktop, vp],
  )

  const insertHvacResult = useCallback((simulator, values, calculation) => {
    try {
      const center = vp.visibleCenterWorld()
      const outputsText = calculation.outputs.map((output) => `${output.label}: ${new Intl.NumberFormat('es-CO', { maximumFractionDigits: 3 }).format(output.value)} ${output.unit}`)
      const details = [
        ...outputsText,
        `Fórmula: ${calculation.formula}`,
        `Entradas: ${Object.entries(values).map(([key, value]) => `${key}=${value}`).join(', ')}`,
        `Supuesto: ${calculation.assumptions}`,
      ].join('\n')
      const primaryResult = calculation.outputs[0] ? `${calculation.outputs[0].label}: ${Number(calculation.outputs[0].value).toFixed(2)} ${calculation.outputs[0].unit}` : 'Resultado calculado'
      const calcNode = { type: 'hvac.calculation', label: simulator.name, subtitle: primaryResult, description: details.slice(0, 490), row: 1 }
      const flow = {
        'air-sensible': [
          ['hvac.zone', 'Zona acondicionada', `Retorno ${values.returnC} °C`], ['hvac.return-duct', 'Retorno', `${values.flowM3h} m³/h`], ['hvac.filter', 'Filtración', 'Aire de retorno'],
          ['hvac.ahu', 'Batería de enfriamiento', primaryResult], ['hvac.fan', 'Ventilador', `${values.density} kg/m³ · cp ${values.cp}`], ['hvac.supply-duct', 'Suministro', `${values.supplyC} °C`], ['hvac.diffuser', 'Difusión a zona', 'Aire tratado'], ['hvac.zone', 'Zona acondicionada', 'Carga sensible calculada'], calcNode,
        ],
        'air-total': [
          ['hvac.zone', 'Zona acondicionada', `h retorno ${values.returnEnthalpy} kJ/kg`], ['hvac.return-duct', 'Retorno', `${values.flowM3h} m³/h`], ['hvac.filter', 'Filtración', 'Aire de retorno'],
          ['hvac.ahu', 'Batería de tratamiento', primaryResult], ['hvac.fan', 'Ventilador', `${values.density} kg/m³`], ['hvac.supply-duct', 'Suministro', `h ${values.supplyEnthalpy} kJ/kg`], ['hvac.diffuser', 'Difusión a zona', 'Aire tratado'], ['hvac.zone', 'Zona acondicionada', 'Carga total calculada'], calcNode,
        ],
        hydronic: [
          ['hvac.chiller', 'Chiller / fuente térmica', `Fluido: ${values.fluid || 'agua'}`], ['hvac.pump', 'Bomba de circulación', `${values.flowLps} L/s`],
          ['hvac.heat-exchanger', 'Carga / intercambiador', `Retorno ${values.returnC} °C · suministro ${values.supplyC} °C`], ['hvac.chiller', 'Retorno a fuente', primaryResult], calcNode,
        ],
        duct: [
          ['hvac.fan', 'Unidad de impulsión', `${values.flowM3h} m³/h`], ['hvac.supply-duct', 'Ducto principal', `${values.widthMm} × ${Number(calculation.outputs.find((output) => output.label.includes('Altura'))?.value || 0).toFixed(0)} mm`],
          ['hvac.diffuser', 'Terminal de aire', `${values.velocity} m/s objetivo`], calcNode,
        ],
        refrigerant: [
          ['hvac.compressor', `Compresor · ${values.refrigerant || 'refrigerante'}`, `Succión ${values.suctionLineC} °C`], ['hvac.condensing-unit', 'Condensador', `Saturación ${values.condensingSaturationC} °C`],
          ['hvac.liquid-line', 'Línea de líquido', `${values.liquidLineC} °C`], ['hvac.expansion-valve', 'Dispositivo de expansión', 'TXV · EEV · capilar'],
          ['hvac.evaporator', 'Evaporador', `Saturación ${values.evaporatingSaturationC} °C`], ['hvac.suction-line', 'Línea de succión', `SH ${calculation.outputs[0]?.value.toFixed(2)} K`], calcNode,
        ],
        cop: [
          ['hvac.heat-pump', `Equipo · ${values.mode || 'enfriamiento'}`, `${values.capacityKw} kW térmicos`], ['hvac.electrical-feed', 'Entrada eléctrica', `${values.electricalKw} kW`], calcNode,
        ],
      }[simulator.id]
      if (!flow) throw new Error('No existe un esquema para este simulador HVAC.')
      const groupId = createId('hvac-simulation')
      const spacing = 205
      const nodes = flow.map(([type, label, subtitle, description, row = 0], index) => createNode(type, { x: center.x - ((flow.length - 1) * spacing) / 2 + index * spacing, y: center.y + row * 145 }, { label, subtitle, description: description || (type === 'hvac.calculation' ? details.slice(0, 490) : ''), groupId })).filter(Boolean)
      if (nodes.length !== flow.length) throw new Error('No se pudieron crear todos los nodos del esquema HVAC.')
      const edges = []
      const addLink = (source, sourcePort, target, targetPort) => edges.push(createEdge({ source: source.id, sourcePort, target: target.id, targetPort }))
      if (simulator.id === 'refrigerant') {
        for (let index = 0; index < 5; index += 1) addLink(nodes[index], 'out', nodes[index + 1], 'in')
        addLink(nodes[5], 'out', nodes[0], 'in')
        addLink(nodes[0], 'out-bottom', nodes[6], 'in-top')
      } else if (simulator.id === 'hydronic') {
        addLink(nodes[0], 'out', nodes[1], 'in'); addLink(nodes[1], 'out', nodes[2], 'in'); addLink(nodes[2], 'out', nodes[3], 'in'); addLink(nodes[3], 'out-bottom', nodes[4], 'in-top')
      } else if (simulator.id === 'cop') {
        addLink(nodes[0], 'out', nodes[2], 'in'); addLink(nodes[1], 'out-bottom', nodes[2], 'in-top')
      } else {
        for (let index = 0; index < nodes.length - 1; index += 1) addLink(nodes[index], 'out', nodes[index + 1], 'in')
      }
      dispatch(actions.addElements(nodes, edges))
    } catch (error) {
      console.error('[EDITOR › SIMULADOR HVAC] No se pudo guardar el resultado:', error)
    }
  }, [diagram.nodes.length, dispatch, gridSize, vp])

  const handleDrop = useCallback(
    (event) => {
      try {
        const type = event.dataTransfer?.getData(SHAPE_MIME)
        if (!type) return
        event.preventDefault()
        addNodeAt(type, vp.toWorld(event.clientX, event.clientY))
      } catch (error) {
        console.error('[EDITOR › LIENZO] Falló soltar el nodo:', error)
      }
    },
    [addNodeAt, vp],
  )

  const selected = selectSingleSelected(state)
  const selectionCount = state.selection.nodes.length + state.selection.edges.length

  const toolbar = (
    <Toolbar
      canUndo={selectCanUndo(state)}
      canRedo={selectCanRedo(state)}
      hasSelection={selectHasSelection(state)}
      canCopy={selectHasSelection(state)}
      canPaste={clipboardReady}
      canGroup={state.selection.nodes.length >= 2}
      canUngroup={diagram.nodes.some((node) => state.selection.nodes.includes(node.id) && node.data?.groupId)}
      canAlign={state.selection.nodes.length >= 2}
      canDistribute={state.selection.nodes.length >= 3}
      canBeautify={diagram.nodes.length >= 2}
      showPanelToggles
      paletteOpen={isDesktop ? paletteVisible && !focusMode : mobilePanel === 'palette'}
      inspectorOpen={isDesktop ? inspectorVisible && !focusMode : mobilePanel === 'inspector'}
      focusMode={focusMode}
      onToggleFocus={() => { setFocusMode((active) => !active); setMobilePanel(null) }}
      onUndo={() => dispatch(actions.undo())}
      onRedo={() => dispatch(actions.redo())}
      onDelete={() => dispatch(actions.deleteSelection())}
      onCopy={copySelection}
      onPaste={pasteSelection}
      onGroup={groupSelection}
      onUngroup={ungroupSelection}
      onAlignLeft={() => alignSelection('x')}
      onAlignTop={() => alignSelection('y')}
      onDistribute={distributeSelection}
      onBeautify={beautifyDiagram}
      appSettings={{ snapToGrid, setSnapToGrid, showGrid, setShowGrid, gridSize, setGridSize, canvasTheme, setCanvasTheme }}
      onTogglePalette={() => {
        if (isDesktop) setPaletteVisible((visible) => !visible)
        else setMobilePanel((current) => current === 'palette' ? null : 'palette')
      }}
      onToggleInspector={() => {
        if (isDesktop) setInspectorVisible((visible) => !visible)
        else setMobilePanel((current) => current === 'inspector' ? null : 'inspector')
      }}
      extra={
        <TransferMenu ocupado={transfer.ocupado} onExport={transfer.exportar} onImportFile={transfer.leerArchivo} onImportText={transfer.leerJsonPegado} onTemplate={transfer.descargarPlantilla} onSaveDiagram={transfer.guardarDiagrama} onSaveDiagramAs={transfer.guardarDiagramaComo} onSaveLocalCopy={transfer.guardarCopiaLocal} onNewProject={transfer.crearProyecto} onOpenProject={transfer.abrirProyecto} onOpenSaved={transfer.abrirCopiaLocal} saveStatus={transfer.saveStatus} />
      }
    />
  )

  return (
    <AppShell actions={toolbar} canvasTheme={canvasTheme}>
      <div className={`${styles.layout} ${isDesktop ? styles.layoutDesktop : ''}`} style={isDesktop ? { gridTemplateColumns: `${paletteVisible && !focusMode ? paletteWidth : 0}px minmax(0, 1fr) ${inspectorVisible && !focusMode ? inspectorWidth : 0}px` } : undefined}>
        <SidePanel title="Nodos" side="left" docked={isDesktop} open={!isDesktop && mobilePanel === 'palette'} collapsed={!paletteVisible || focusMode} width={paletteWidth} onWidthChange={setPaletteWidth} onToggle={() => setPaletteVisible(false)} onClose={() => setMobilePanel(null)}>
          <Palette onAdd={handlePaletteAdd} tool={activeTool} onToolChange={setActiveTool} onInsertSimulation={insertHvacResult} />
        </SidePanel>

        <Canvas
          ref={canvasRef}
          diagram={diagram}
          selection={state.selection}
          viewport={vp.viewport}
          handlers={handlers}
          draft={draft}
          marquee={marquee}
          drawingDraft={drawingDraft}
          onTextChange={updateCanvasText}
          onTextFocus={checkpointCanvasText}
          onTextFinish={finishCanvasText}
          alignmentGuides={alignmentGuides}
          tool={activeTool}
          gridSize={gridSize}
          showGrid={showGrid}
          onDrop={handleDrop}
        >
          <CanvasSearch nodes={diagram.nodes} onSelect={(node) => {
            const bounds = nodeRect(node)
            const center = { x: bounds.x + bounds.width / 2, y: bounds.y + bounds.height / 2 }
            dispatch(actions.setSelection([node.id], []))
            vp.setViewport((current) => ({ ...current, x: vp.size.width / 2 - center.x * current.zoom, y: vp.size.height / 2 - center.y * current.zoom }))
          }} />
          <ZoomControls
            zoom={vp.viewport.zoom}
            onZoomIn={() => vp.zoomBy(1.2)}
            onZoomOut={() => vp.zoomBy(1 / 1.2)}
            onReset={() => vp.zoomTo(1)}
            onFit={fitView}
          />
        </Canvas>

        <SidePanel title="Propiedades" side="right" docked={isDesktop} open={!isDesktop && mobilePanel === 'inspector'} collapsed={!inspectorVisible || focusMode} width={inspectorWidth} onWidthChange={setInspectorWidth} onToggle={() => setInspectorVisible(false)} onClose={() => setMobilePanel(null)}>
          <Inspector diagram={diagram} selected={selected} selectionCount={selectionCount} dispatch={dispatch} />
        </SidePanel>
      </div>
      <ImportPreviewModal previa={transfer.previa} actual={diagram} onCancel={transfer.cancelarImportacion} onConfirm={transfer.confirmarImportacion} onAddComponent={transfer.agregarComponente} />
    </AppShell>
  )
}
