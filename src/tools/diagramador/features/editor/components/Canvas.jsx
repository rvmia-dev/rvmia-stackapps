// A03/A04: lienzo SVG del editor. Vista: recibe el viewport y los handlers del controlador.
import { forwardRef } from 'react'
import { GRID } from '@diagramador/config/constants.js'
import { bezierPath } from '@diagramador/core/model/geometry.js'
import DiagramScene from '@diagramador/views/scene/DiagramScene.jsx'
import AlignmentGuides from './AlignmentGuides.jsx'
import styles from '../editor.module.css'

const Canvas = forwardRef(function Canvas(
  { diagram, selection, viewport, handlers, draft, marquee, drawingDraft, alignmentGuides, tool = 'select', gridSize = GRID.size, showGrid = true, onDrop, onTextChange, onTextFocus, children },
  containerRef,
) {
  const { x, y, zoom } = viewport
  const step = gridSize * zoom
  const isEmpty = !diagram?.nodes?.length

  return (
    <div
      ref={containerRef}
      className={styles.canvas}
      onContextMenu={(event) => { handlers.onContextMenu?.(event); event.preventDefault() }}
      onDragOver={(e) => {
        if (e.dataTransfer?.types?.includes('application/x-df-shape')) e.preventDefault()
      }}
      onDrop={onDrop}
    >
      <svg className={`${styles.svg} ${styles[`tool${tool[0].toUpperCase()}${tool.slice(1)}`] || ''}`} role="application" aria-label="Lienzo del diagrama" {...handlers}>
        <defs>
          <pattern id="df-grid" width={step} height={step} x={x % step} y={y % step} patternUnits="userSpaceOnUse">
            <circle cx={step / 2} cy={step / 2} r={Math.max(0.8, GRID.dotRadius * zoom)} fill="var(--df-color-grid-dot)" />
          </pattern>
        </defs>
          {showGrid && <rect width="100%" height="100%" fill="url(#df-grid)" />}
        <g transform={`translate(${x} ${y}) scale(${zoom})`}>
          <DiagramScene diagram={diagram} selection={selection} onTextChange={onTextChange} onTextFocus={onTextFocus} onEdgeDoubleClick={handlers.onDoubleClick} />
          {drawingDraft && <path d={drawingDraft.points.map((point, index) => `${index ? 'L' : 'M'} ${point.x} ${point.y}`).join(' ')} fill="none" stroke={drawingDraft.color} strokeWidth={drawingDraft.width} strokeLinecap="round" strokeLinejoin="round" opacity=".82" pointerEvents="none" />}
          {draft && (
            <path
              className={`${styles.draft} ${draft.valid ? styles.draftValid : ''}`}
              d={bezierPath(draft.from, { ...draft.to, side: draft.to.side || (draft.from.side === 'right' ? 'left' : 'right') }).d}
            />
          )}
          {marquee && <rect className={styles.marquee} {...marquee} />}
          <AlignmentGuides data={alignmentGuides} zoom={zoom} />
        </g>
      </svg>
      {isEmpty && <p className={styles.empty}>Arrastra un nodo desde la paleta o tócalo para agregarlo.</p>}
      {children}
    </div>
  )
})

export default Canvas
