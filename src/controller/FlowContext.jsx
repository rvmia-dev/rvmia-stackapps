// CONTROLADOR › Conexión con la herramienta Diagramador de flujos (src/tools/diagramador).
// VD/A04 (original → nuevo): antes el diagramador era otra app (puerto 5180) embebida en un iframe y
// hablaba por postMessage con validación de origen y URL configurable. Ahora es una herramienta de este
// proyecto: se monta como componente y se habla con un canal en memoria (createDesignerLink), con los
// mismos mensajes. Aquí se recibe el diagrama, se guarda el último en el navegador (y se le devuelve a
// la herramienta al abrir, para no perderlo al recargar) y, si la generación automática está activa,
// se sincronizan los frames.
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { App } from "antd";
import { useEditor } from "./EditorContext.jsx";
import { applyFlowPatch, flowPatchFor, syncFlow } from "../model/flowToViews.js";
import { createDesignerLink, isDiagram } from "../tools/diagramador/index.js";

const KEY = "disenador-vistas:flujo";
/** Mientras se escribe, un diagrama que llega "atrasado" no debe pisar lo recién escrito. */
const PENDING_MS = 1500;

const FlowCtx = createContext(null);

function readSaved() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || "{}");
    return { auto: raw.auto !== false, diagram: isDiagram(raw.diagram) ? raw.diagram : null };
  } catch {
    return { auto: true, diagram: null };
  }
}

export function FlowProvider({ children }) {
  const { state, actions } = useEditor();
  const { message } = App.useApp();
  const saved = useRef(readSaved());
  const [link] = useState(createDesignerLink);
  const [auto, setAuto] = useState(saved.current.auto);
  const [diagram, setDiagram] = useState(saved.current.diagram);
  const [status, setStatus] = useState({ connected: false, lastAt: null, error: null });
  const diagramRef = useRef(diagram);
  diagramRef.current = diagram;
  // Cambios enviados a la herramienta y aún no confirmados: clave "node:id" / "edge:id"
  const pending = useRef(new Map());

  // Persistencia (best-effort)
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify({ auto, diagram })); } catch (err) { console.error("[FLUJO › GUARDAR]", err); }
  }, [auto, diagram]);

  // Diagramas que publica la herramienta
  useEffect(() => link.onDiagram((received) => {
    // Reaplica lo que se escribió en Diseño y la herramienta todavía no devolvió
    let incoming = received;
    const now = Date.now();
    for (const [key, p] of pending.current) {
      const list = p.target === "edge" ? incoming.edges : incoming.nodes;
      const cur = list.find((x) => x.id === p.id)?.data || {};
      const confirmed = Object.entries(p.data).every(([k, v]) => cur[k] === v);
      if (confirmed || now - p.at > PENDING_MS) pending.current.delete(key);
      else incoming = applyFlowPatch(incoming, p);
    }
    setDiagram(incoming);
    setStatus({ connected: true, lastAt: Date.now(), error: null });
  }), [link]);

  /** Diseño → Flujo: un texto vinculado se editó en el lienzo o el Inspector. */
  useEffect(() => actions.onBoundEdit((spec, value) => {
    const current = diagramRef.current;
    const patch = flowPatchFor(current, spec, value);
    if (!patch) return;
    // Optimista: el diagrama local cambia ya (la pantalla se regenera con el mismo texto)
    const key = `${patch.target}:${patch.id}`;
    const prev = pending.current.get(key);
    pending.current.set(key, { ...patch, data: { ...(prev?.data || {}), ...patch.data }, at: Date.now() });
    setDiagram(applyFlowPatch(current, patch));
    if (!link.sendPatch(patch)) {
      setStatus((st) => ({ ...st, error: "El diagramador no está abierto: el cambio se aplicará cuando se abra." }));
    }
  }), [actions, link]);

  /** Pide el diagrama actual a la herramienta (botón "Sincronizar"). */
  const requestDiagram = useCallback(() => link.requestDiagram(), [link]);

  // Generación automática: cada cambio del diagrama (o del proyecto, p. ej. al deshacer) se reaplica.
  // syncFlow es idempotente: si no hay cambios devuelve el mismo proyecto y no se despacha nada.
  useEffect(() => {
    if (!auto || !isDiagram(diagram)) return;
    try {
      const next = syncFlow(state.project, diagram);
      if (next !== state.project) actions.applyFlow(next);
    } catch (err) {
      console.error("[FLUJO › GENERAR VISTAS]", err);
      message.error("No se pudieron generar las vistas desde el diagrama.");
    }
  }, [auto, diagram, state.project, actions, message]);

  const generateNow = useCallback(() => {
    if (!isDiagram(diagram)) { message.info("Aún no hay diagrama. Abra la pestaña Flujo para dibujarlo."); return; }
    try {
      const next = syncFlow(state.project, diagram);
      if (next !== state.project) actions.applyFlow(next);
      message.success("Vistas actualizadas desde el diagrama");
    } catch (err) {
      console.error("[FLUJO › GENERAR VISTAS]", err);
      message.error("No se pudieron generar las vistas desde el diagrama.");
    }
  }, [diagram, state.project, actions, message]);

  const value = useMemo(() => ({
    link, initialDiagram: saved.current.diagram, auto, setAuto, diagram, status, setStatus, requestDiagram, generateNow,
  }), [link, auto, diagram, status, requestDiagram, generateNow]);

  return <FlowCtx.Provider value={value}>{children}</FlowCtx.Provider>;
}

export function useFlow() {
  const ctx = useContext(FlowCtx);
  if (!ctx) throw new Error("useFlow debe usarse dentro de <FlowProvider>.");
  return ctx;
}
