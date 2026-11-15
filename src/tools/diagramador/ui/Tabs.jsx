// AT/A01: pestañas con contenido (equivale a Tabs de antd).
import { useState } from 'react'
import Segmented from './Segmented.jsx'

export default function Tabs({ items = [], defaultKey, label }) {
  const [activa, setActiva] = useState(defaultKey || items[0]?.key)
  const actual = items.find((i) => i.key === activa) || items[0]
  return (
    <div>
      <Segmented label={label} value={actual?.key} onChange={setActiva} options={items.map((i) => ({ value: i.key, label: i.label }))} />
      <div role="tabpanel">{actual?.children}</div>
    </div>
  )
}
