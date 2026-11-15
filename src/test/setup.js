// A01 → A05 → VD/A04: configuración común de pruebas (matchers, registro de paletas de la herramienta de flujos y limpieza del DOM).
import '@testing-library/jest-dom/vitest'
import '@diagramador/shapes/index.js'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

afterEach(() => {
  cleanup()
})