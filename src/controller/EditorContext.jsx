// CONTROLADOR › Une el modelo (reducer) con la vista. Expone acciones con manejo de errores.
import React, { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef } from "react";
import { App } from "antd";
import { editorReducer, initialState } from "../model/editorReducer.js";
import { createNode, findNode, findParent } from "../model/tree.js";
import { createProject, getActiveFrame } from "../model/project.js";
import { CATALOG } from "../model/catalog.js";
import { loadCurrent, saveCurrent, saveNamed } from "../services/storage.js";
import { autoSaveProjectFile, clearProjectFileHandle, saveProjectFile, saveProjectFileAs, setProjectFileHandle } from "../services/projectFile.js";
import { downloadText, slug } from "../services/files.js";
import { toJson } from "../services/exportJson.js";

const EditorCtx = createContext(null);

export function EditorProvider({ children }) {
  const [raw, dispatch] = useReducer(editorReducer, undefined, () => initialState(loadCurrent() || createProject()));
  const [saveStatus, setSaveStatus] = React.useState("Guardado local en navegador");
  const projectRef = useRef(raw.present);
  projectRef.current = raw.present;
  const { message } = App.useApp();

  // Errores del modelo → aviso en pantalla (el detalle ya quedó en consola)
  useEffect(() => {
    if (raw.lastError) message.warning(raw.lastError.message);
  }, [raw.lastError, message]);

  // Autoguardado del proyecto completo con espera de 400 ms
  const timer = useRef();
  useEffect(() => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      if (!saveCurrent(raw.present)) message.error("No se pudo autoguardar en el navegador (almacenamiento lleno o bloqueado).");
      else setSaveStatus("Cambios guardados localmente");
    }, 400);
    return () => clearTimeout(timer.current);
  }, [raw.present, message]);

  // Archivo vinculado: cada minuto se actualiza sin abrir diálogos.
  useEffect(() => {
    const interval = setInterval(async () => {
      const project = projectRef.current;
      try {
        if (!saveCurrent(project)) throw new Error("No se pudo escribir en el almacenamiento del navegador.");
        const result = await autoSaveProjectFile(project);
        if (result.saved) setSaveStatus("Archivo actualizado · " + new Date().toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit" }));
        else if (result.reason === "permission") setSaveStatus("Permiso pendiente · pulsa Guardar");
        else setSaveStatus("Autoguardado local · " + new Date().toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit" }));
      } catch (err) {
        console.error("[ARCHIVO › AUTOGUARDAR CADA MINUTO]", err);
        setSaveStatus("Error de guardado · pulsa Guardar");
      }
    }, 60_000);
    return () => clearInterval(interval);
  }, []);

  // Estado derivado para la vista: proyecto, frame activo y su árbol
  const state = useMemo(() => {
    const frame = getActiveFrame(raw.present);
    return { ...raw, project: raw.present, frame, tree: frame.tree, device: frame.device, saveStatus };
  }, [raw, saveStatus]);

  const actions = useMemo(() => {
    const a = {
      addNew(type, parentId, index = null) {
        try {
          dispatch({ type: "ADD", parentId, index, node: createNode(type) });
        } catch (err) {
          console.error("[EDITOR › AGREGAR]", err);
          message.error(err.message);
        }
      },
      /** Contenedor seleccionado → adentro. Componente simple → justo después de él, en su padre. */
      addToSelection(type, tree, selectedId) {
        const sel = findNode(tree, selectedId) || tree;
        if (CATALOG[sel.type]?.container) return a.addNew(type, sel.id);
        const parent = findParent(tree, sel.id) || tree;
        const idx = parent.children.findIndex((c) => c.id === sel.id);
        a.addNew(type, parent.id, idx < 0 ? null : idx + 1);
      },
      move: (id, parentId, index) => dispatch({ type: "MOVE", id, parentId, index }),
      update: (id, patch) => {
        dispatch({ type: "UPDATE_PROPS", id, patch });
      },
      remove: (id) => dispatch({ type: "DELETE", id }),
      duplicate: (id) => dispatch({ type: "DUPLICATE", id }),
      select: (id) => dispatch({ type: "SELECT", id }),
      setDevice: (device) => dispatch({ type: "SET_DEVICE", device }),
      // Frames
      addFrame: () => dispatch({ type: "ADD_FRAME" }),
      duplicateFrame: (id) => dispatch({ type: "DUPLICATE_FRAME", id }),
      deleteFrame: (id) => dispatch({ type: "DELETE_FRAME", id }),
      renameFrame: (id, name) => {
        dispatch({ type: "RENAME_FRAME", id, name });
      },
      moveFrame: (id, delta) => dispatch({ type: "MOVE_FRAME", id, delta }),
      openFrame: (id) => dispatch({ type: "SET_ACTIVE_FRAME", id }),
      setOverview: (value) => dispatch({ type: "SET_OVERVIEW", value }),
      renameProject: (name) => dispatch({ type: "RENAME_PROJECT", name }),
      // Archivo e historial
      async saveFileAs() {
        const project = projectRef.current;
        setSaveStatus("Guardando copia nueva…");
        try {
          const fileName = await saveProjectFileAs(project);
          setSaveStatus("Guardado · " + new Date().toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit" }));
          message.success("Proyecto guardado como " + fileName + ". El autoguardado seguirá este archivo.");
          return fileName;
        } catch (err) {
          if (err?.name === "AbortError") return null;
          console.error("[ARCHIVO › GUARDAR COMO]", err);
          throw err;
        }
      },
      async saveFile() {
        const project = projectRef.current;
        setSaveStatus("Guardando proyecto…");
        try { saveNamed(project.name, project); } catch (err) { console.error("[ARCHIVO › COPIA LOCAL]", err); }
        try {
          const fileName = await saveProjectFile(project);
          setSaveStatus("Guardado · " + new Date().toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit" }));
          message.success("Guardado en " + fileName + ". Se actualizará automáticamente cada minuto.");
        } catch (err) {
          if (err?.name === "AbortError") return;
          if (err?.code === "FILE_SYSTEM_ACCESS_UNSUPPORTED") {
            downloadText(slug(project.name) + ".json", toJson(project), "application/json");
            setSaveStatus("Descargado · autoguardado en navegador");
            message.warning("Se descargó una copia JSON. Este navegador no puede actualizarla automáticamente; el proyecto sigue guardándose en el navegador.");
            return;
          }
          console.error("[ARCHIVO › GUARDAR PROYECTO]", err);
          setSaveStatus("Error de guardado · pulsa Guardar");
          message.error(err?.message || "No se pudo guardar el archivo local.");
        }
      },
      async load(project, fileHandle = null) {
        try {
          if (fileHandle) await setProjectFileHandle(fileHandle);
          else await clearProjectFileHandle();
        } catch (err) {
          console.error("[ARCHIVO › VINCULAR PROYECTO] No se pudo actualizar el archivo asociado:", err);
          setSaveStatus("Guardado local en navegador · archivo sin vincular");
        }
        dispatch({ type: "LOAD", project });
      },
      async reset(name = "Proyecto") {
        try { await clearProjectFileHandle(); }
        catch (err) { console.error("[ARCHIVO › NUEVO PROYECTO] No se pudo desvincular el archivo anterior:", err); }
        dispatch({ type: "LOAD", project: createProject(name) });
        setSaveStatus("Proyecto nuevo · guardado en navegador");
      },
      undo: () => dispatch({ type: "UNDO" }),
      redo: () => dispatch({ type: "REDO" }),
      jumpUndo: (steps) => dispatch({ type: "JUMP_UNDO", steps }),
      // Diagrama de flujo
      applyFlow: (project) => dispatch({ type: "SYNC_FLOW", project }),
      relinkFrame: (id) => dispatch({ type: "RELINK_FRAME", id }),
      unlinkFrame: (id) => dispatch({ type: "UNLINK_FRAME", id }),
    };
    return a;
  }, [message]);

  const value = useMemo(() => ({ state, actions }), [state, actions]);
  return <EditorCtx.Provider value={value}>{children}</EditorCtx.Provider>;
}

export function useEditor() {
  const ctx = useContext(EditorCtx);
  if (!ctx) throw new Error("useEditor debe usarse dentro de <EditorProvider>.");
  return ctx;
}

/** Atajos: Supr (eliminar), Ctrl+Z / Ctrl+Y (deshacer/rehacer), Ctrl+D (duplicar), Esc (seleccionar página). */
export function useKeyboardShortcuts() {
  const { state, actions } = useEditor();
  const ref = useRef(state);
  ref.current = state;
  const handler = useCallback((e) => {
    const tag = (e.target?.tagName || "").toLowerCase();
    if (["input", "textarea", "select"].includes(tag) || e.target?.isContentEditable) return;
    const ctrl = e.ctrlKey || e.metaKey;
    const key = e.key.toLowerCase();
    const sel = ref.current.selectedId;
    const editing = !ref.current.overview;
    if (ctrl && key === "z" && !e.shiftKey) { e.preventDefault(); actions.undo(); }
    else if (ctrl && (key === "y" || (key === "z" && e.shiftKey))) { e.preventDefault(); actions.redo(); }
    else if (editing && ctrl && key === "d" && sel !== "root") { e.preventDefault(); actions.duplicate(sel); }
    else if (editing && (e.key === "Delete" || e.key === "Backspace") && sel !== "root") { e.preventDefault(); actions.remove(sel); }
    else if (e.key === "Escape") { actions.select("root"); actions.setOverview(false); }
  }, [actions]);
  useEffect(() => {
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [handler]);
}
