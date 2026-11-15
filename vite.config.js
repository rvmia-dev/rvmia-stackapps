// Diseñador de vistas RVMIA: una sola app. La herramienta Diagramador de flujos vive en src/tools/diagramador
// y se importa con el alias @diagramador (VD/A04: antes era otro proyecto en el puerto 5180).
import { fileURLToPath, URL } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@diagramador": fileURLToPath(new URL("./src/tools/diagramador", import.meta.url)),
    },
  },
  // exceljs (~930 kB) y jsPDF (~400 kB) se cargan aparte solo al importar/exportar (import dinámico).
  build: {
    chunkSizeWarningLimit: 1000,
  },
  server: { port: 5174 },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.js"],
    css: true,
    include: ["src/**/*.test.{js,jsx}"],
  },
});

