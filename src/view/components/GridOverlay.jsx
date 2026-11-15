// VISTA › Cuadrícula del lienzo (solo guía visual; no se exporta).
// Tipos: puntos, líneas, mayor/menor, columnas 12 / 24 (con medianil) y línea base de 8 pt.
import React from "react";

export default function GridOverlay({ settings, padding, dark }) {
  const { grid, gridSize, gridOpacity, gutter } = settings;
  if (grid === "none") return null;
  const size = Math.max(4, Number(gridSize) || 16);
  const ink = dark ? `rgba(180,200,220,${gridOpacity * 0.35})` : `rgba(22,119,255,${gridOpacity * 0.22})`;
  const inkStrong = dark ? `rgba(180,200,220,${gridOpacity * 0.6})` : `rgba(22,119,255,${gridOpacity * 0.4})`;
  const colFill = dark ? `rgba(95,211,154,${gridOpacity * 0.12})` : `rgba(255,77,79,${gridOpacity * 0.1})`;
  const colEdge = dark ? `rgba(95,211,154,${gridOpacity * 0.35})` : `rgba(255,77,79,${gridOpacity * 0.3})`;

  if (grid === "columns" || grid === "columns24") {
    const n = grid === "columns" ? 12 : 24;
    return (
      <div className="vd-grid vd-grid--cols" style={{ padding, gap: Number(gutter) || 0, gridTemplateColumns: `repeat(${n}, 1fr)` }} aria-hidden>
        {Array.from({ length: n }, (_, i) => (
          <div key={i} style={{ background: colFill, borderLeft: `1px solid ${colEdge}`, borderRight: `1px solid ${colEdge}` }} />
        ))}
      </div>
    );
  }

  let style;
  if (grid === "dots") {
    style = { backgroundImage: `radial-gradient(${inkStrong} 1px, transparent 1.2px)`, backgroundSize: `${size}px ${size}px` };
  } else if (grid === "lines") {
    style = {
      backgroundImage: `linear-gradient(${ink} 1px, transparent 1px), linear-gradient(90deg, ${ink} 1px, transparent 1px)`,
      backgroundSize: `${size}px ${size}px`,
    };
  } else if (grid === "squares") {
    const major = size * 5;
    style = {
      backgroundImage: [
        `linear-gradient(${inkStrong} 1px, transparent 1px)`, `linear-gradient(90deg, ${inkStrong} 1px, transparent 1px)`,
        `linear-gradient(${ink} 1px, transparent 1px)`, `linear-gradient(90deg, ${ink} 1px, transparent 1px)`,
      ].join(","),
      backgroundSize: `${major}px ${major}px, ${major}px ${major}px, ${size}px ${size}px, ${size}px ${size}px`,
    };
  } else if (grid === "baseline") {
    style = { backgroundImage: `linear-gradient(${inkStrong} 1px, transparent 1px)`, backgroundSize: `100% 8px` };
  }
  return <div className="vd-grid" style={style} aria-hidden />;
}
