// MODELO › Proyecto con varios frames (pantallas), al estilo Figma.
// Proyecto: { version: 2, name, activeId, frames: [{ id, name, device, tree }] }
import { createRoot, newId, validateTree, cloneWithNewIds } from "./tree.js";

export const DEVICES = {
  desktop: { label: "Escritorio", width: 1280 },
  tablet: { label: "Tablet", width: 768 },
  mobile: { label: "Celular", width: 375 },
};

export function createFrame(name = "Pantalla", device = "desktop") {
  const tree = createRoot();
  tree.props = { ...tree.props, title: name };
  return { id: newId("frame"), name, device, tree };
}

export function createProject(name = "Proyecto") {
  const frame = createFrame("Pantalla 1");
  return { version: 2, name, activeId: frame.id, frames: [frame] };
}

export function getActiveFrame(project) {
  return project.frames.find((f) => f.id === project.activeId) || project.frames[0];
}

/** Reemplaza el árbol del frame activo. */
export function setActiveTree(project, tree) {
  const active = getActiveFrame(project);
  if (tree === active.tree) return project;
  return { ...project, frames: project.frames.map((f) => (f.id === active.id ? { ...f, tree } : f)) };
}

export function updateFrame(project, id, patch) {
  return { ...project, frames: project.frames.map((f) => (f.id === id ? { ...f, ...patch } : f)) };
}

export function addFrame(project, afterId) {
  const n = project.frames.length + 1;
  const frame = createFrame(`Pantalla ${n}`, getActiveFrame(project)?.device || "desktop");
  const idx = project.frames.findIndex((f) => f.id === afterId);
  const frames = [...project.frames];
  frames.splice(idx < 0 ? frames.length : idx + 1, 0, frame);
  return { ...project, frames, activeId: frame.id };
}

export function duplicateFrame(project, id) {
  const src = project.frames.find((f) => f.id === id);
  if (!src) throw new Error("Frame no encontrado.");
  // La copia es un frame manual (no se sincroniza con el diagrama)
  const { auto, ...rest } = src;
  const copy = { ...rest, id: newId("frame"), name: `${src.name} (copia)`, tree: cloneWithNewIds(src.tree) };
  copy.tree.id = "root"; // la raíz de cada frame siempre es "root"
  const idx = project.frames.findIndex((f) => f.id === id);
  const frames = [...project.frames];
  frames.splice(idx + 1, 0, copy);
  return { ...project, frames, activeId: copy.id };
}

export function deleteFrame(project, id) {
  if (project.frames.length <= 1) throw new Error("El proyecto debe tener al menos un frame.");
  const idx = project.frames.findIndex((f) => f.id === id);
  const frames = project.frames.filter((f) => f.id !== id);
  const activeId = project.activeId === id ? frames[Math.max(0, idx - 1)].id : project.activeId;
  return { ...project, frames, activeId };
}

export function moveFrame(project, id, delta) {
  const idx = project.frames.findIndex((f) => f.id === id);
  const to = idx + delta;
  if (idx < 0 || to < 0 || to >= project.frames.length) return project;
  const frames = [...project.frames];
  const [f] = frames.splice(idx, 1);
  frames.splice(to, 0, f);
  return { ...project, frames };
}

/** Valida un proyecto; acepta también una vista suelta (versión 1) y la convierte en proyecto. */
export function normalizeProject(data) {
  if (data?.type === "Page") {
    const tree = validateTree(data);
    const name = tree.props?.title || "Pantalla 1";
    const frame = { id: newId("frame"), name, device: "desktop", tree };
    return { version: 2, name: "Proyecto", activeId: frame.id, frames: [frame] };
  }
  if (!data || !Array.isArray(data.frames) || !data.frames.length) throw new Error("El proyecto no tiene frames.");
  const frames = data.frames.map((f, i) => ({
    id: typeof f.id === "string" ? f.id : newId("frame"),
    name: String(f.name || `Pantalla ${i + 1}`),
    device: DEVICES[f.device] ? f.device : "desktop",
    tree: validateTree(f.tree, `frame "${f.name || i + 1}"`),
    // Vínculo con el diagrama de flujo (frames generados automáticamente)
    ...(f.auto && typeof f.auto.nodeId === "string" ? { auto: { nodeId: f.auto.nodeId, sig: String(f.auto.sig || ""), detached: !!f.auto.detached, orphan: !!f.auto.orphan, kind: String(f.auto.kind || "") } } : {}),
  }));
  const activeId = frames.some((f) => f.id === data.activeId) ? data.activeId : frames[0].id;
  return { version: 2, name: String(data.name || "Proyecto"), activeId, frames };
}
