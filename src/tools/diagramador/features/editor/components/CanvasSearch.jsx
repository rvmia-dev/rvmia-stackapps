import { useMemo, useState } from 'react'
import { Search, X } from 'lucide-react'
import styles from '../editor.module.css'

function searchableText(node) {
  const values = [node.type]
  const visit = (value, key = '') => {
    if (/image|dataurl|base64/i.test(key)) return
    if (typeof value === 'string') values.push(value)
    else if (Array.isArray(value)) value.forEach((item) => visit(item, key))
    else if (value && typeof value === 'object') Object.entries(value).forEach(([childKey, child]) => visit(child, childKey))
  }
  visit(node.data)
  return values.join(' ').toLocaleLowerCase()
}

export default function CanvasSearch({ nodes, onSelect }) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const matches = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase()
    if (!normalized) return []
    return nodes.filter((node) => searchableText(node).includes(normalized)).slice(0, 30)
  }, [nodes, query])

  const selectMatch = (node) => {
    onSelect(node)
    setOpen(false)
  }
  const handleKeyDown = (event) => {
    if (event.key === 'Escape') { setOpen(false); setQuery(''); return }
    if (!matches.length) return
    if (event.key === 'ArrowDown') { event.preventDefault(); setActiveIndex((index) => (index + 1) % matches.length) }
    if (event.key === 'ArrowUp') { event.preventDefault(); setActiveIndex((index) => (index - 1 + matches.length) % matches.length) }
    if (event.key === 'Enter') { event.preventDefault(); selectMatch(matches[activeIndex] || matches[0]) }
  }

  return <div className={styles.canvasSearch}>
    {!open ? <button type="button" className={styles.canvasSearchToggle} aria-label="Buscar en el diagrama" title="Buscar nodos en el diagrama" onClick={() => setOpen(true)}><Search size={17} /></button> : <div className={styles.canvasSearchPanel}>
      <div className={styles.canvasSearchInputWrap}><Search size={16} aria-hidden="true" /><input autoFocus type="search" aria-label="Buscar nodos en el diagrama" placeholder="Buscar en el diagrama…" value={query} onChange={(event) => { setQuery(event.target.value); setActiveIndex(0) }} onKeyDown={handleKeyDown} /><button type="button" aria-label="Cerrar búsqueda" onClick={() => { setOpen(false); setQuery('') }}><X size={16} /></button></div>
      {query.trim() && <div className={styles.canvasSearchResults} role="listbox" aria-label="Resultados de búsqueda">
        {!matches.length ? <div className={styles.canvasSearchEmpty}>Sin coincidencias</div> : <>
          <div className={styles.canvasSearchCount}>{matches.length === 30 ? '30+' : matches.length} resultado(s)</div>
          {matches.map((node, index) => <button type="button" role="option" aria-selected={index === activeIndex} className={styles.canvasSearchResult} key={node.id} onMouseEnter={() => setActiveIndex(index)} onClick={() => selectMatch(node)}><span>{node.data?.label || node.data?.title || node.type}</span><small>{node.type}</small></button>)}
        </>}
      </div>}
    </div>}
  </div>
}
