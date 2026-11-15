// VISTA › Lienzo: renderiza la vista con antd real y permite seleccionar, arrastrar y soltar.
import React, { useMemo, useState } from "react";
import { Tooltip } from "antd";
import { CopyOutlined, DeleteOutlined, HolderOutlined, InboxOutlined } from "@ant-design/icons";
import { useEditor } from "../../controller/EditorContext.jsx";
import { applyDrop, dropSide, endDrag, readDrag, startDragMove } from "../../controller/dnd.js";
import { renderTree } from "../renderers/renderNode.jsx";
import { CATALOG, paddingOf } from "../../model/catalog.js";
import { FrameTheme, useTheme } from "../../controller/ThemeContext.jsx";
import GridOverlay from "./GridOverlay.jsx";

const EDGE = 12; // px de borde en contenedores para soltar antes/después en vez de adentro

const DEVICE_WIDTH = { desktop: "100%", tablet: 768, mobile: 375 };

function buildParentMap(node, map = {}, parent = null) {
  (node.children || []).forEach((c, i) => {
    map[c.id] = { parentId: node.id, parentType: node.type, index: i };
    buildParentMap(c, map, node);
  });
  return map;
}

export default function Canvas() {
  const { state, actions } = useEditor();
  const { tree, selectedId, device } = state;
  const [hover, setHover] = useState(null); // { id, pos: before|after|inside }
  const parents = useMemo(() => buildParentMap(tree), [tree]);
  const { canvas, isDark } = useTheme();

  const clear = () => setHover(null);

  function computePos(e, node) {
    const info = parents[node.id];
    const def = CATALOG[node.type];
    const horizontal = info?.parentType === "Row";
    if (node.type === "TabPane") return "inside";
    if (def.container) {
      const r = e.currentTarget.getBoundingClientRect();
      const d = horizontal ? Math.min(e.clientX - r.left, r.right - e.clientX) : Math.min(e.clientY - r.top, r.bottom - e.clientY);
      if (d > EDGE) return "inside";
    }
    return dropSide(e, horizontal);
  }

  function onDrop(e, node) {
    e.preventDefault();
    e.stopPropagation();
    const data = readDrag(e);
    const pos = computePos(e, node);
    clear();
    endDrag();
    if (!data || (data.kind === "move" && data.id === node.id)) return;
    if (pos === "inside") return applyDrop(data, actions, node.id, null);
    const info = parents[node.id];
    if (!info) return;
    applyDrop(data, actions, info.parentId, pos === "before" ? info.index : info.index + 1);
  }

  const wrap = (node, element) => {
    const def = CATALOG[node.type];
    const selected = node.id === selectedId;
    const h = hover?.id === node.id ? hover.pos : null;
    const horizontal = parents[node.id]?.parentType === "Row";
    const cls = [
      "vd-frame",
      def.container ? "vd-frame--container" : "vd-frame--leaf",
      ["Tag", "Button"].includes(node.type) && parents[node.id]?.parentType === "Space" ? "vd-frame--inline" : "",
      selected ? "is-selected" : "",
      h ? `drop-${h}${horizontal ? "-h" : ""}` : "",
    ].join(" ");
    const isPane = node.type === "TabPane";
    return (
      <div
        key={node.id}
        className={cls}
        draggable={!isPane}
        onDragStart={(e) => startDragMove(e, node.id)}
        onDragEnd={() => { endDrag(); clear(); }}
        onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); const pos = computePos(e, node); if (hover?.id !== node.id || hover.pos !== pos) setHover({ id: node.id, pos }); }}
        onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setHover((cur) => (cur?.id === node.id ? null : cur)); }}
        onDrop={(e) => onDrop(e, node)}
        onClick={(e) => { e.stopPropagation(); actions.select(node.id); }}
      >
        {selected && (
          <div className="vd-frame__bar" onClick={(e) => e.stopPropagation()}>
            {!isPane && <HolderOutlined />}
            <span>{def.label}</span>
            {!isPane && (
              <>
                <Tooltip title="Duplicar (Ctrl+D)"><CopyOutlined onClick={() => actions.duplicate(node.id)} /></Tooltip>
                <Tooltip title="Eliminar (Supr)"><DeleteOutlined onClick={() => actions.remove(node.id)} /></Tooltip>
              </>
            )}
          </div>
        )}
        {element}
      </div>
    );
  };

  const empty = (node) => (
    <div key={`${node.id}-empty`} className="vd-empty">
      <InboxOutlined /> Suelte aquí — {CATALOG[node.type].label}
    </div>
  );

  return (
    <div className="vd-canvas-scroll" onClick={() => actions.select("root")}>
      <div
        className={`vd-canvas vd-neon-ring ${isDark && canvas.frameDark ? "is-frame-dark" : ""} ${selectedId === "root" ? "is-root-selected" : ""} ${hover?.id === "root" ? "drop-root" : ""}`}
        style={{ width: DEVICE_WIDTH[device], maxWidth: "100%" }}
        onDragOver={(e) => { e.preventDefault(); if (hover?.id !== "root") setHover({ id: "root", pos: "inside" }); }}
        onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) clear(); }}
        onDrop={(e) => { e.preventDefault(); const data = readDrag(e); clear(); endDrag(); applyDrop(data, actions, "root", null); }}
      >
        <GridOverlay settings={canvas} padding={paddingOf(tree.props) ?? 16} dark={isDark && canvas.frameDark} />
        <div className="vd-canvas__label">{state.frame.name} · {device === "desktop" ? "Escritorio" : device === "tablet" ? "Tablet 768" : "Celular 375"}</div>
        {/* Contenido del frame: claro, o gris oscuro suave en nocturno (la exportación siempre sale clara) */}
        <FrameTheme>{renderTree(tree, { mode: "edit", device, wrap, empty })}</FrameTheme>
        {tree.children.length > 0 && <div className="vd-root-tail">Arrastre aquí para agregar al final</div>}
      </div>
    </div>
  );
}
