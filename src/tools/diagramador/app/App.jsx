import { useState } from 'react'
import '@diagramador/shapes/index.js'
import '@diagramador/app/styles/tool.css'
import { useHashRoute } from '@diagramador/app/router/useHashRoute.js'
import { themeToVariables } from '@diagramador/config/themeCss.js'
import { createSampleDiagram } from '@diagramador/core/model/sampleDiagram.js'
import { loadLocalDiagram } from '@diagramador/features/editor/export/localDiagramFile.js'
import EditorProvider from '@diagramador/core/store/EditorProvider.jsx'
import EditorPage from '@diagramador/features/editor/pages/EditorPage.jsx'
import ToastProvider from '@diagramador/ui/ToastProvider.jsx'

const THEME_VARIABLES = themeToVariables()

export default function App() {
  const [diagram] = useState(() => loadLocalDiagram() || createSampleDiagram())
  useHashRoute()
  return (
    <div className="df-tool" style={THEME_VARIABLES}>
      <ToastProvider>
        <EditorProvider initialDiagram={diagram}><EditorPage /></EditorProvider>
      </ToastProvider>
    </div>
  )
}
