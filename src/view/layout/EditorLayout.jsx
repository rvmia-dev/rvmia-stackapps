// VISTA › Distribución responsive: en escritorio 3 paneles; en tablet/celular, paleta e inspector en cajones.
// Arriba la barra de frames; en "vista general" el centro muestra todos los frames en miniatura.
import React, { useState } from "react";
import { Drawer, Grid, Tabs } from "antd";
import { LeftOutlined, RightOutlined } from "@ant-design/icons";
import Toolbar from "../components/Toolbar.jsx";
import FramesBar from "../components/FramesBar.jsx";
import Palette from "../components/Palette.jsx";
import Canvas from "../components/Canvas.jsx";
import Overview from "../components/Overview.jsx";
import Inspector from "../components/Inspector.jsx";
import Outline from "../components/Outline.jsx";
import ExportModal from "../components/ExportModal.jsx";
import { useEditor, useKeyboardShortcuts } from "../../controller/EditorContext.jsx";
import { useTheme } from "../../controller/ThemeContext.jsx";

const sideTabs = (onPicked) => [
  { key: "palette", label: "Componentes", children: <Palette onPicked={onPicked} /> },
  { key: "outline", label: "Estructura", children: <Outline /> },
];

export default function EditorLayout() {
  useKeyboardShortcuts();
  const { state } = useEditor();
  const { isDark } = useTheme();
  const screens = Grid.useBreakpoint();
  const compact = !screens.lg; // < 992 px
  const [leftOpen, setLeftOpen] = useState(false);
  const [rightOpen, setRightOpen] = useState(false);
  const [leftVisible, setLeftVisible] = useState(true);
  const [rightVisible, setRightVisible] = useState(true);
  const [leftWidth, setLeftWidth] = useState(270);
  const [rightWidth, setRightWidth] = useState(300);
  const [focusMode, setFocusMode] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const showSides = !compact && !state.overview && !focusMode;
  const panelHeader = (side, title, onCollapse) => (
    <div className="vd-side__header">
      <strong>{title}</strong>
      <button type="button" className="vd-side__collapse" onClick={onCollapse} aria-label={`Plegar ${title}`} title={`Plegar ${title}`}>
        {side === "left" ? <LeftOutlined /> : <RightOutlined />}
      </button>
    </div>
  );
  const resizeHandle = (side, setWidth, title) => ({
    className: `vd-side__resize vd-side__resize--${side}`, role: "separator", tabIndex: 0,
    "aria-orientation": "vertical", "aria-label": `Ajustar ancho de ${title}`,
    onPointerDown: (event) => { event.preventDefault(); event.currentTarget.setPointerCapture(event.pointerId); },
    onPointerMove: (event) => {
      if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
      const rect = event.currentTarget.parentElement.getBoundingClientRect();
      const raw = side === "left" ? event.clientX - rect.left : rect.right - event.clientX;
      setWidth(Math.max(210, Math.min(440, Math.round(raw / 10) * 10)));
    },
    onKeyDown: (event) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault(); setWidth((value) => Math.max(210, Math.min(440, value + (event.key === "ArrowRight" ? 10 : -10) * (side === "right" ? -1 : 1))));
    },
  });

  return (
    <div className={`vd-app ${isDark ? "is-dark" : ""}`}>
      <Toolbar compact={compact} onOpenPalette={() => compact ? setLeftOpen(true) : setLeftVisible((visible) => !visible)} onOpenInspector={() => compact ? setRightOpen(true) : setRightVisible((visible) => !visible)} focusMode={focusMode} onToggleFocus={() => setFocusMode((active) => !active)} onExport={() => setExportOpen(true)} />
      <FramesBar />
      <div className="vd-main">
        {!compact && !state.overview && <aside aria-hidden={!showSides || !leftVisible} inert={!showSides || !leftVisible} className={`vd-side vd-side--left vd-neon${!showSides || !leftVisible ? " is-collapsed" : ""}`} style={{ width: showSides && leftVisible ? leftWidth : 0, flexBasis: showSides && leftVisible ? leftWidth : 0 }}>{panelHeader("left", "Componentes", () => setLeftVisible(false))}<Tabs size="small" items={sideTabs()} /><div {...resizeHandle("left", setLeftWidth, "Componentes")} /></aside>}
        <main className="vd-center">{state.overview ? <Overview /> : <Canvas />}</main>
        {!compact && !state.overview && <aside aria-hidden={!showSides || !rightVisible} inert={!showSides || !rightVisible} className={`vd-side vd-side--right vd-neon${!showSides || !rightVisible ? " is-collapsed" : ""}`} style={{ width: showSides && rightVisible ? rightWidth : 0, flexBasis: showSides && rightVisible ? rightWidth : 0 }}>{panelHeader("right", "Propiedades", () => setRightVisible(false))}<Inspector /><div {...resizeHandle("right", setRightWidth, "Propiedades")} /></aside>}
      </div>

      {compact && (
        <>
          <Drawer placement="left" open={leftOpen && !state.overview} onClose={() => setLeftOpen(false)} width={`min(${leftWidth}px, 90vw)`} title="Componentes" rootClassName={isDark ? "vd-drawer-dark" : ""} styles={{ body: { padding: 12 } }}>
            <Tabs size="small" items={sideTabs(() => setLeftOpen(false))} />
          </Drawer>
          <Drawer placement="right" open={rightOpen && !state.overview} onClose={() => setRightOpen(false)} width={`min(${rightWidth}px, 90vw)`} title="Propiedades" rootClassName={isDark ? "vd-drawer-dark" : ""} styles={{ body: { padding: 12 } }}>
            <Inspector />
          </Drawer>
        </>
      )}
      <ExportModal open={exportOpen} onClose={() => setExportOpen(false)} />
    </div>
  );
}

