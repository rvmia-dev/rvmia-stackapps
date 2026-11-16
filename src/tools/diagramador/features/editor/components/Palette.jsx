// A05: paleta de figuras. Clic/toque = agregar al centro; arrastrar = soltar donde quieras.
import { createElement, useEffect, useMemo, useState } from 'react'
import { GripVertical, Star } from 'lucide-react'
import { listPalettes } from '@diagramador/shapes/registry.js'
import { categoryColor } from '@diagramador/shapes/categories.js'
import { getIcon } from '@diagramador/shapes/icons.js'
import HvacSimulators from './HvacSimulators.jsx'
import styles from '../editor.module.css'

export const SHAPE_MIME = 'application/x-df-shape'
const PALETTE_ORDER_MIME = 'application/x-df-palette-order'
const PALETTE_ORDER_KEY = 'df:palette-order:v1'

const CATEGORY_PRESENTATION = {
  n8n: ['n8n', 'Automatización', 'workflow'], RVMIA: ['RVMIA', 'Flujo empresarial', 'workflow'],
  azure: ['Azure', 'Arquitectura cloud', 'cloudCog'], aws: ['AWS', 'Arquitectura cloud', 'server'],
  digitalocean: ['DigitalOcean', 'Infraestructura cloud', 'cloud'], containers: ['Docker · contenedores', 'Docker · Compose · Kubernetes', 'container'],
  network: ['Redes', 'Infraestructura', 'network'], ai: ['Arquitectura IA', 'Modelos, agentes y datos', 'workflow'],
  uml: ['UML', 'Software y procesos', 'layers'], 'entity-relations': ['Entidad relación', 'Modelado de datos', 'database'],
  'engineering-handling': ['Manejo de materiales', 'Transporte industrial', 'boxes'], 'hvac-equipment': ['HVAC · equipos', 'Equipos y ciclo', 'fan'],
  'industrial-control': ['Control industrial', 'PLC · PAC · DCS · SCADA', 'circuit'], 'industrial-instrumentation': ['Instrumentación', 'Sensores · medición · válvulas', 'gauge'],
  'industrial-drives': ['Accionamientos', 'Motores · potencia · seguridad', 'settings'], 'industrial-protocols': ['Protocolos industriales', 'Redes y buses de campo', 'network'],
  'software-architecture': ['Arquitectura de software', 'Aplicaciones · servicios · datos', 'layers'], 'software-delivery': ['Desarrollo y entrega', 'Git · Docker · CI/CD', 'workflow'],
  'nasa-planetary': ['NASA · modelos planetarios 3D', 'Cuerpos celestes · recursos · visualización', 'orbit'],
  collaboration: ['Reuniones y colaboración', 'Meet · Teams · comunicación', 'users'],
  'email-platforms': ['Correo y productividad', 'Gmail · Outlook · Microsoft 365 · Google Workspace', 'mail'],
  forms: ['Formularios y datos', 'Campos · variables · validación', 'file'],
  'hvac-air': ['HVAC · aire', 'Distribución de aire', 'wind'], 'hvac-refrigerant': ['HVAC · refrigerante', 'Refrigerante y tubería', 'snowflake'],
  'hvac-controls': ['HVAC · control', 'Control e instrumentación', 'sliders'], 'hvac-safety': ['HVAC · seguridad', 'Seguridad y auxiliares', 'shieldCheck'],
}
const TOOLS = [
  { id: 'select', label: 'Seleccionar', short: 'Select', icon: 'select', description: 'Mover nodos y seleccionar elementos' },
  { id: 'pan', label: 'Mover lienzo', short: 'Mover', icon: 'hand', description: 'Desplazar el área de trabajo' },
  { id: 'connect', label: 'Conectar', short: 'Unir', icon: 'link', description: 'Unir nodos desde sus puertos' },
  { id: 'pencil', label: 'Lápiz', short: 'Lápiz', icon: 'pencil', description: 'Dibujar anotaciones libres' },
  { id: 'text', label: 'Texto / título', short: 'Texto', icon: 'type', description: 'Clic en el lienzo para escribir un título o etiqueta sin caja' },
  { id: 'eraser', label: 'Borrador', short: 'Borrar', icon: 'eraser', description: 'Borrar nodos, conexiones o trazos' },
]

const VARIANT_CLASS = {
  pill: styles.paletteIconPill,
  circle: styles.paletteIconCircle,
  wide: styles.paletteIconWide,
}

export default function Palette({ onAdd, tool = 'select', onToolChange, onInsertSimulation }) {
  const [query, setQuery] = useState('')
  const [paletteOrder, setPaletteOrder] = useState(() => {
    try {
      const saved = typeof window === 'undefined' ? [] : JSON.parse(window.localStorage.getItem(PALETTE_ORDER_KEY) || '[]')
      return Array.isArray(saved) ? saved.filter((id) => typeof id === 'string') : []
    } catch (error) {
      console.error('[EDITOR › ORDEN DE CATEGORÍAS] No se pudo leer el orden guardado:', error)
      return []
    }
  })
  const [draggingPalette, setDraggingPalette] = useState('')
  const [dropTargetPalette, setDropTargetPalette] = useState('')
  const [favorites, setFavorites] = useState(() => {
    try {
      const saved = typeof window === 'undefined' ? [] : JSON.parse(window.localStorage.getItem('df:favorites:v1') || '[]')
      return Array.isArray(saved) ? saved.filter((value) => typeof value === 'string') : []
    } catch (error) {
      console.error('[EDITOR › FAVORITOS] No se pudieron leer:', error)
      return []
    }
  })
  const palettes = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase('es')
    const registered = listPalettes()
    const positions = new Map(paletteOrder.map((id, index) => [id, index]))
    return registered.map((palette, originalIndex) => ({
      ...palette,
      originalIndex,
      shapes: palette.shapes.filter((shape) => !['forms.text-block', 'forms.image'].includes(shape.type)).filter((shape) => !normalized || `${shape.name} ${shape.type} ${shape.defaults?.subtitle || ''} ${shape.defaults?.description || ''}`.toLocaleLowerCase('es').includes(normalized)),
    })).filter((palette) => palette.shapes.length).sort((a, b) => {
      const aOrder = positions.has(a.id) ? positions.get(a.id) : paletteOrder.length + a.originalIndex
      const bOrder = positions.has(b.id) ? positions.get(b.id) : paletteOrder.length + b.originalIndex
      return aOrder - bOrder
    })
  }, [paletteOrder, query])
  const allShapes = useMemo(() => listPalettes().flatMap((palette) => palette.shapes), [])
  const favoriteShapes = useMemo(() => favorites.map((type) => allShapes.find((shape) => shape.type === type)).filter(Boolean), [allShapes, favorites])
  useEffect(() => {
    try { window.localStorage.setItem('df:favorites:v1', JSON.stringify(favorites)) }
    catch (error) { console.error('[EDITOR › FAVORITOS] No se pudieron guardar:', error) }
  }, [favorites])
  useEffect(() => {
    try { window.localStorage.setItem(PALETTE_ORDER_KEY, JSON.stringify(paletteOrder)) }
    catch (error) { console.error('[EDITOR › ORDEN DE CATEGORÍAS] No se pudo guardar el orden:', error) }
  }, [paletteOrder])
  const reorderPalette = (sourceId, targetId) => {
    if (!sourceId || !targetId || sourceId === targetId) return
    try {
      setPaletteOrder((current) => {
        const ids = listPalettes().map((palette) => palette.id)
        const next = [...current.filter((id) => ids.includes(id)), ...ids.filter((id) => !current.includes(id))]
        const sourceIndex = next.indexOf(sourceId)
        const targetIndex = next.indexOf(targetId)
        if (sourceIndex < 0 || targetIndex < 0 || sourceIndex === targetIndex) return current
        next.splice(targetIndex, 0, next.splice(sourceIndex, 1)[0])
        return next
      })
    } catch (error) { console.error('[EDITOR › ORDEN DE CATEGORÍAS] No se pudo reordenar la paleta:', error) }
  }
  const toggleFavorite = (type) => setFavorites((current) => current.includes(type) ? current.filter((item) => item !== type) : [...current, type])
  const renderShape = (shape) => {
    const favorite = favorites.includes(shape.type)
    return <li key={shape.type} className={styles.paletteShapeRow}>
      <button type="button" className={styles.paletteItem} draggable onDragStart={(event) => {
        try { event.dataTransfer.setData(SHAPE_MIME, shape.type); event.dataTransfer.effectAllowed = 'copy' }
        catch (error) { console.error('[EDITOR › PALETA] No se pudo iniciar el arrastre:', error) }
      }} onClick={() => onAdd?.(shape.type)} title={`Agregar ${shape.name}`}>
        <span className={`${styles.paletteIcon} ${VARIANT_CLASS[shape.variant] || ''}`}>{createElement(getIcon(shape.defaults?.icon), { size: 20, color: categoryColor(shape.defaults?.category), 'aria-hidden': 'true' })}</span>
        <span className={styles.paletteItemName}>{shape.name}</span>
      </button>
      <button type="button" className={`${styles.favoriteToggle}${favorite ? ` ${styles.favoriteActive}` : ''}`} aria-label={favorite ? `Quitar ${shape.name} de favoritos` : `Agregar ${shape.name} a favoritos`} aria-pressed={favorite} title={favorite ? 'Quitar de favoritos' : 'Agregar a favoritos'} onClick={() => toggleFavorite(shape.type)}><Star size={14} fill={favorite ? 'currentColor' : 'none'} aria-hidden="true" /></button>
    </li>
  }
  return (
    <div className={styles.palette}>
      <label className={styles.paletteSearchLabel} htmlFor="df-shape-search">Buscar nodos</label>
      <input id="df-shape-search" className={styles.paletteSearch} type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Ej.: AWS, válvula, UML…" />
      <details className={styles.paletteSection} open>
        <summary className={styles.paletteSectionTitle}><span>Favoritos</span><span className={styles.paletteSectionMeta}>{favoriteShapes.length}</span></summary>
        {favoriteShapes.length ? <ul className={`${styles.paletteList} ${styles.favoriteList}`}>{favoriteShapes.map(renderShape)}</ul> : <p className={styles.favoriteEmpty}>Marca nodos con la estrella para tenerlos a mano.</p>}
      </details>
      <details className={styles.paletteSection} open>
        <summary className={styles.paletteSectionTitle}><span>Herramientas</span><span className={styles.paletteSectionMeta}>{TOOLS.length}</span></summary>
        <div className={styles.designTools}>
          {TOOLS.map((item) => {
            const Icon = getIcon(item.icon)
            return <button key={item.id} type="button" className={`${styles.designTool}${tool === item.id ? ` ${styles.designToolActive}` : ''}`} aria-pressed={tool === item.id} onClick={() => onToolChange?.(item.id)} title={item.description}><span className={styles.designToolIcon}><Icon size={17} aria-hidden="true" /></span><span className={styles.designToolLabel}>{item.label}</span><span className={styles.designToolShort}>{item.short}</span></button>
          })}
        </div>
      </details>
      <details className={styles.paletteSection} open>
        <summary className={styles.paletteSectionTitle}><span>Nodos</span><span className={styles.paletteSectionMeta}>{palettes.length} categorías</span></summary>
      <div className={styles.paletteGroups}>
      {palettes.map((palette) => (
        <details key={palette.id} className={`${styles.paletteGroup}${dropTargetPalette === palette.id ? ` ${styles.paletteGroupDropTarget}` : ''}`} open={query.trim() ? true : undefined}
          onDragOver={(event) => {
            if (Array.from(event.dataTransfer?.types || []).includes(PALETTE_ORDER_MIME)) { event.preventDefault(); event.dataTransfer.dropEffect = 'move'; setDropTargetPalette(palette.id) }
          }}
          onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setDropTargetPalette('') }}
          onDrop={(event) => {
            const sourceId = event.dataTransfer?.getData(PALETTE_ORDER_MIME)
            if (!sourceId) return
            event.preventDefault(); event.stopPropagation()
            reorderPalette(sourceId, palette.id)
            setDraggingPalette(''); setDropTargetPalette('')
          }}>
          {(() => {
            const [name, subtitle, iconName] = CATEGORY_PRESENTATION[palette.id] || [palette.name, 'Biblioteca de nodos', 'layers']
            const Icon = getIcon(iconName)
            return <summary className={styles.paletteGroupTitle} style={{ '--palette-accent': categoryColor(palette.shapes[0]?.defaults?.category) }}><span className={`${styles.paletteReorderHandle}${draggingPalette === palette.id ? ` ${styles.paletteReorderHandleDragging}` : ''}`} draggable aria-label={`Arrastrar categoría ${name} para reordenar`} title="Arrastra para cambiar el orden" onClick={(event) => { event.preventDefault(); event.stopPropagation() }} onDragStart={(event) => { event.stopPropagation(); setDraggingPalette(palette.id); event.dataTransfer.setData(PALETTE_ORDER_MIME, palette.id); event.dataTransfer.effectAllowed = 'move' }} onDragEnd={() => { setDraggingPalette(''); setDropTargetPalette('') }}><GripVertical size={16} aria-hidden="true" /></span><span className={styles.paletteCategoryIcon}><Icon size={17} aria-hidden="true" /></span><span className={styles.paletteCategoryCopy}><strong>{name}</strong><small>{subtitle}</small></span><span className={styles.paletteCount}>{palette.shapes.length}</span><span className={styles.paletteChevron} aria-hidden="true">›</span></summary>
          })()}
          <ul className={styles.paletteList}>{palette.shapes.map(renderShape)}</ul>
        </details>
      ))}
      </div>
      </details>
      <HvacSimulators onInsertResult={onInsertSimulation} />
      {!palettes.length && <p className={styles.hint}>No hay nodos para “{query}”.</p>}
      <p className={styles.hint}>Toca para agregar al centro o arrastra al lienzo. Une nodos desde sus puertos.</p>
    </div>
  )
}



