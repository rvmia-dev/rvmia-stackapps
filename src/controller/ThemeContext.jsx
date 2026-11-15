// CONTROLADOR › Tema del editor (claro / nocturno) y ajustes del lienzo (cuadrícula, padding).
// Son preferencias de quien usa el editor: se guardan en el navegador, no en el proyecto.
// La exportación (HTML/JSX) siempre sale con el tema claro del ERP.
import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { ConfigProvider, theme as antdTheme } from "antd";
import esES from "antd/locale/es_ES";

const KEY_THEME = "disenador-vistas:tema";
const KEY_CANVAS = "disenador-vistas:lienzo";
const ThemeCtx = createContext(null);

/** Acento verde suave del modo nocturno (antes #39ff14, demasiado fuerte). */
export const ACCENT = "#5fd39a";

/** Tema claro del ERP: contenido de frames en modo claro y exportación. */
export const LIGHT_THEME = { algorithm: antdTheme.defaultAlgorithm, token: { colorPrimary: "#1677ff", borderRadius: 6 } };

/** Interfaz nocturna: grafito azulado, no negro puro (menos contraste, menos fatiga). */
const DARK_THEME = {
  algorithm: antdTheme.darkAlgorithm,
  token: {
    colorPrimary: ACCENT, colorBgBase: "#1b2027", colorBgContainer: "#232932", colorBgElevated: "#2a313b",
    colorBorder: "#3a4350", colorBorderSecondary: "#313945", colorText: "#dfe5ec", colorTextSecondary: "#9aa6b5",
    colorTextLightSolid: "#10261b", borderRadius: 6,
  },
};

/** Contenido del frame en nocturno: oscuro suave y legible (solo vista previa; se exporta en claro). */
const FRAME_DARK_THEME = {
  algorithm: antdTheme.darkAlgorithm,
  token: {
    colorPrimary: "#4c9aff", colorBgBase: "#262c35", colorBgContainer: "#2c333d", colorBgElevated: "#323a45",
    colorBorder: "#424c5a", colorBorderSecondary: "#38414d", colorText: "#e3e8ee", borderRadius: 6,
  },
};

export const GRID_TYPES = [
  { value: "none", label: "Sin cuadrícula" },
  { value: "dots", label: "Puntos" },
  { value: "lines", label: "Líneas" },
  { value: "squares", label: "Cuadrícula mayor/menor" },
  { value: "columns", label: "Columnas (12)" },
  { value: "columns24", label: "Columnas (24, antd)" },
  { value: "baseline", label: "Línea base (8 pt)" },
];

export const DEFAULT_CANVAS = { grid: "dots", gridSize: 16, gridOpacity: 0.5, padding: 24, gutter: 16, frameDark: true };

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? { ...fallback, ...JSON.parse(raw) } : fallback;
  } catch {
    return fallback;
  }
}

function readInitialMode() {
  try {
    const saved = localStorage.getItem(KEY_THEME);
    if (saved === "dark" || saved === "light") return saved;
    return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  } catch {
    return "light";
  }
}

export function ThemeProvider({ children }) {
  const [mode, setMode] = useState(readInitialMode);
  const [canvas, setCanvasState] = useState(() => readJson(KEY_CANVAS, DEFAULT_CANVAS));

  useEffect(() => {
    try { localStorage.setItem(KEY_THEME, mode); } catch (err) { console.error("[TEMA › GUARDAR]", err); }
    document.documentElement.dataset.vdTheme = mode;
  }, [mode]);

  useEffect(() => {
    try { localStorage.setItem(KEY_CANVAS, JSON.stringify(canvas)); } catch (err) { console.error("[LIENZO › GUARDAR AJUSTES]", err); }
  }, [canvas]);

  const value = useMemo(() => ({
    mode,
    isDark: mode === "dark",
    toggle: () => setMode((m) => (m === "dark" ? "light" : "dark")),
    canvas,
    setCanvas: (patch) => setCanvasState((c) => ({ ...c, ...patch })),
    resetCanvas: () => setCanvasState(DEFAULT_CANVAS),
  }), [mode, canvas]);

  return (
    <ThemeCtx.Provider value={value}>
      <ConfigProvider locale={esES} theme={mode === "dark" ? DARK_THEME : LIGHT_THEME}>{children}</ConfigProvider>
    </ThemeCtx.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeCtx);
  if (!ctx) throw new Error("useTheme debe usarse dentro de <ThemeProvider>.");
  return ctx;
}

/** Tema del contenido de un frame en el lienzo. inherit:false evita heredar tokens de la interfaz. */
export function FrameTheme({ children }) {
  const { isDark, canvas } = useTheme();
  const base = isDark && canvas.frameDark ? FRAME_DARK_THEME : LIGHT_THEME;
  return <ConfigProvider theme={{ ...base, inherit: false }}>{children}</ConfigProvider>;
}
