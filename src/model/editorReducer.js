// MODELO › Estado del editor con historial (deshacer / rehacer) sobre el PROYECTO completo.
// Las acciones de componentes se aplican al árbol del frame activo.
import { CATALOG } from "./catalog.js";
import { insertNode, removeNode, updateProps, moveNode, findNode, findParent, cloneWithNewIds } from "./tree.js";
import {
  createProject, getActiveFrame, setActiveTree, updateFrame, addFrame, duplicateFrame, deleteFrame, moveFrame,
} from "./project.js";

const HISTORY_LIMIT = 100;

export function initialState(project) {
  // pastLabels/futureLabels: descripción de cada paso, para mostrar "Deshacer: Agregar Tabla"
  return { past: [], pastLabels: [], present: project || createProject(), future: [], futureLabels: [], selectedId: "root", overview: false, lastError: null };
}

const typeLabel = (project, id) => {
  const t = getActiveFrame(project).tree;
  const n = findNode(t, id);
  return n ? CATALOG[n.type]?.label ?? n.type : "componente";
};

/** Texto legible de cada acción para el historial. */
function labelFor(state, action) {
  const p = state.present;
  switch (action.type) {
    case "ADD": return `Agregar ${CATALOG[action.node?.type]?.label ?? "componente"}`;
    case "MOVE": return `Mover ${typeLabel(p, action.id)}`;
    case "UPDATE_PROPS": return `Editar ${typeLabel(p, action.id)}`;
    case "DELETE": return `Eliminar ${typeLabel(p, action.id)}`;
    case "DUPLICATE": return `Duplicar ${typeLabel(p, action.id)}`;
    case "ADD_FRAME": return "Nuevo frame";
    case "DUPLICATE_FRAME": return "Duplicar frame";
    case "DELETE_FRAME": return "Eliminar frame";
    case "RENAME_FRAME": return "Renombrar frame";
    case "MOVE_FRAME": return "Reordenar frames";
    case "SET_DEVICE": return "Cambiar dispositivo";
    case "RENAME_PROJECT": return "Renombrar proyecto";
    case "RELINK_FRAME": return "Volver a vincular con el diagrama";
    case "UNLINK_FRAME": return "Desvincular del diagrama";
    default: return action.type;
  }
}

/** Guarda el proyecto actual en el historial y aplica el nuevo. */
function commit(state, project, extra = {}) {
  if (project === state.present) return { ...state, ...extra };
  return {
    ...state,
    past: [...state.past, state.present].slice(-HISTORY_LIMIT),
    pastLabels: [...state.pastLabels, state._label || "Cambio"].slice(-HISTORY_LIMIT),
    present: project,
    future: [],
    futureLabels: [],
    lastError: null,
    ...extra,
  };
}

const tree = (state) => getActiveFrame(state.present).tree;
/** Aplica el árbol al frame activo. Si era un frame generado del diagrama, queda "editado a mano" (no se regenera). */
const withTree = (state, t, keepLink = false) => {
  let project = setActiveTree(state.present, t);
  const frame = getActiveFrame(project);
  // keepLink: edición de un texto vinculado al diagrama → la pantalla sigue sincronizada (el cambio
  // viaja al diagrama y vuelve). Cualquier otra edición la deja "editada a mano".
  if (!keepLink && project !== state.present && frame.auto && !frame.auto.detached) {
    project = updateFrame(project, frame.id, { auto: { ...frame.auto, detached: true } });
  }
  return project;
};

/** Tras deshacer/rehacer o cambiar de frame, la selección debe existir en el frame activo. */
function safeSelection(project, id) {
  return findNode(getActiveFrame(project).tree, id) ? id : "root";
}

export function editorReducer(rawState, action) {
  const state = { ...rawState, _label: labelFor(rawState, action) };
  try {
    switch (action.type) {
      // ───── Componentes (frame activo)
      case "ADD":
        return commit(state, withTree(state, insertNode(tree(state), action.parentId, action.index, action.node)), { selectedId: action.node.id });
      case "MOVE":
        return commit(state, withTree(state, moveNode(tree(state), action.id, action.parentId, action.index)));
      case "UPDATE_PROPS": {
        const target = findNode(tree(state), action.id);
        const bound = !!target?.bind && Object.keys(action.patch).every((k) => target.bind[k]);
        let project = withTree(state, updateProps(tree(state), action.id, action.patch), bound);
        // El título de la página y el nombre del frame van sincronizados
        if (action.id === "root" && typeof action.patch.title === "string") project = updateFrame(project, project.activeId, { name: action.patch.title });
        return commit(state, project);
      }
      case "DELETE": {
        const parent = findParent(tree(state), action.id);
        return commit(state, withTree(state, removeNode(tree(state), action.id)), { selectedId: parent?.id || "root" });
      }
      case "DUPLICATE": {
        const t = tree(state);
        const node = findNode(t, action.id);
        const parent = findParent(t, action.id);
        if (!node || !parent) return state;
        const copy = cloneWithNewIds(node);
        const idx = parent.children.findIndex((c) => c.id === action.id) + 1;
        return commit(state, withTree(state, insertNode(t, parent.id, idx, copy)), { selectedId: copy.id });
      }
      case "SELECT":
        return { ...state, selectedId: action.id };

      // ───── Frames
      case "ADD_FRAME":
        return commit(state, addFrame(state.present, state.present.activeId), { selectedId: "root", overview: false });
      case "DUPLICATE_FRAME":
        return commit(state, duplicateFrame(state.present, action.id), { selectedId: "root" });
      case "DELETE_FRAME": {
        const project = deleteFrame(state.present, action.id);
        return commit(state, project, { selectedId: safeSelection(project, state.selectedId) });
      }
      case "RENAME_FRAME": {
        const frame = state.present.frames.find((f) => f.id === action.id);
        if (!frame) return state;
        const name = String(action.name || "").trim() || frame.name;
        // Frame vinculado: el nombre es el de la Pantalla del diagrama → se sincroniza (no se desvincula)
        const project = updateFrame(state.present, action.id, { name, tree: { ...frame.tree, props: { ...frame.tree.props, title: name } } });
        return commit(state, project);
      }
      case "MOVE_FRAME":
        return commit(state, moveFrame(state.present, action.id, action.delta));
      case "SET_DEVICE":
        return commit(state, updateFrame(state.present, state.present.activeId, { device: action.device }));
      // ───── Diagrama de flujo
      case "SYNC_FLOW":
        // Viene del diagrama: reemplaza el presente SIN entrar al historial (es idempotente y se reaplica)
        if (action.project === state.present) return rawState;
        return { ...state, present: action.project, selectedId: safeSelection(action.project, state.selectedId) };
      case "RELINK_FRAME": {
        // Volver a vincular: se descarta la edición manual y la próxima sincronización lo regenera
        const frame = state.present.frames.find((f) => f.id === action.id);
        if (!frame?.auto) return state;
        return commit(state, updateFrame(state.present, action.id, { auto: { ...frame.auto, detached: false, sig: "" } }));
      }
      case "UNLINK_FRAME": {
        const frame = state.present.frames.find((f) => f.id === action.id);
        if (!frame?.auto) return state;
        return commit(state, updateFrame(state.present, action.id, { auto: { ...frame.auto, detached: true } }));
      }
      case "SET_ACTIVE_FRAME":
        // Cambiar de frame no entra al historial
        return { ...state, present: { ...state.present, activeId: action.id }, selectedId: "root", overview: false };
      case "SET_OVERVIEW":
        return { ...state, overview: !!action.value };
      case "RENAME_PROJECT":
        return commit(state, { ...state.present, name: String(action.name || "").trim() || "Proyecto" });

      // ───── Archivo e historial
      case "LOAD":
        return initialState(action.project);
      case "JUMP_UNDO": {
        // Deshacer varios pasos de una vez (desde la lista del historial)
        let st = rawState;
        for (let i = 0; i < action.steps; i += 1) st = editorReducer(st, { type: "UNDO" });
        return st;
      }
      case "UNDO": {
        if (!state.past.length) return state;
        const prev = state.past[state.past.length - 1];
        const label = state.pastLabels[state.pastLabels.length - 1];
        return { ...state, past: state.past.slice(0, -1), pastLabels: state.pastLabels.slice(0, -1), present: prev,
          future: [state.present, ...state.future], futureLabels: [label, ...state.futureLabels], selectedId: safeSelection(prev, state.selectedId) };
      }
      case "REDO": {
        if (!state.future.length) return state;
        const next = state.future[0];
        return { ...state, past: [...state.past, state.present], pastLabels: [...state.pastLabels, state.futureLabels[0]], present: next,
          future: state.future.slice(1), futureLabels: state.futureLabels.slice(1), selectedId: safeSelection(next, state.selectedId) };
      }
      default:
        return state;
    }
  } catch (err) {
    // Reglas de anidamiento rotas, nodos no encontrados, etc.: no se rompe el estado.
    console.error(`[EDITOR › ${action.type}]`, err);
    return { ...state, lastError: { message: err.message, at: Date.now() } };
  }
}
