// MODELO › Árbol de la vista. Funciones puras e inmutables (devuelven un árbol nuevo).
// Nodo: { id, type, props, children: [] }
import { CATALOG } from "./catalog.js";

let counter = 0;
export function newId(type = "n") {
  counter += 1;
  return `${type.toLowerCase()}_${Date.now().toString(36)}${counter.toString(36)}`;
}

export function createRoot() {
  return { id: "root", type: "Page", props: { ...CATALOG.Page.defaults }, children: [] };
}

/** Crea un nodo con sus valores por defecto e hijos iniciales (Row → 2 Col, Tabs → 2 pestañas). */
export function createNode(type, propsOverride = {}) {
  const def = CATALOG[type];
  if (!def) throw new Error(`Tipo de componente desconocido: ${type}`);
  const children = (def.initialChildren || []).map((c) => createNode(c.type, c.props));
  return { id: newId(type), type, props: { ...def.defaults, ...propsOverride }, children };
}

export function findNode(node, id) {
  if (!node) return null;
  if (node.id === id) return node;
  for (const c of node.children || []) {
    const f = findNode(c, id);
    if (f) return f;
  }
  return null;
}

export function findParent(node, id) {
  for (const c of node.children || []) {
    if (c.id === id) return node;
    const f = findParent(c, id);
    if (f) return f;
  }
  return null;
}

/** ¿`id` está dentro del subárbol de `ancestorId`? (evita meter un nodo dentro de sí mismo) */
export function isDescendant(root, ancestorId, id) {
  const anc = findNode(root, ancestorId);
  return !!anc && !!findNode(anc, id);
}

function mapTree(node, fn) {
  const mapped = fn(node);
  return { ...mapped, children: (mapped.children || []).map((c) => mapTree(c, fn)) };
}

/** Reglas de anidamiento. Devuelve { ok, wrapWith?, reason? } */
export function checkAccept(parentType, childType) {
  const p = CATALOG[parentType];
  const c = CATALOG[childType];
  if (!p?.container) return { ok: false, reason: `"${p?.label ?? parentType}" no admite componentes dentro.` };
  if (Array.isArray(p.accepts) && !p.accepts.includes(childType)) {
    if (p.wrapWith && (!c.parents || c.parents.includes(p.wrapWith)) && CATALOG[p.wrapWith].accepts === "any") {
      return { ok: true, wrapWith: p.wrapWith };
    }
    return { ok: false, reason: `"${p.label}" solo admite: ${p.accepts.map((t) => CATALOG[t].label).join(", ")}.` };
  }
  if (c.parents && !c.parents.includes(parentType)) {
    return { ok: false, reason: `"${c.label}" solo puede ir dentro de: ${c.parents.map((t) => CATALOG[t].label).join(", ")}.` };
  }
  return { ok: true };
}

/** Inserta `child` en `parentId` en la posición `index` (al final si es null). Aplica envoltura automática. */
export function insertNode(root, parentId, index, child) {
  const parent = findNode(root, parentId);
  if (!parent) throw new Error("Contenedor destino no encontrado.");
  const rule = checkAccept(parent.type, child.type);
  if (!rule.ok) throw new Error(rule.reason);
  let toInsert = child;
  if (rule.wrapWith) {
    const wrapper = createNode(rule.wrapWith);
    wrapper.children = [child];
    if (rule.wrapWith === "Col") wrapper.props = { ...wrapper.props, span: 24, md: 24 };
    toInsert = wrapper;
  }
  return mapTree(root, (n) => {
    if (n.id !== parentId) return n;
    const kids = [...n.children];
    const i = index == null || index > kids.length ? kids.length : Math.max(0, index);
    kids.splice(i, 0, toInsert);
    return { ...n, children: kids };
  });
}

export function removeNode(root, id) {
  if (id === "root") throw new Error("La página no se puede eliminar.");
  return mapTree(root, (n) => ({ ...n, children: (n.children || []).filter((c) => c.id !== id) }));
}

export function updateProps(root, id, patch) {
  return mapTree(root, (n) => (n.id === id ? { ...n, props: { ...n.props, ...patch } } : n));
}

/** Copia profunda con ids nuevos (para duplicar). */
export function cloneWithNewIds(node) {
  return { ...node, id: newId(node.type), props: { ...node.props }, children: (node.children || []).map(cloneWithNewIds) };
}

/** Mueve un nodo existente a otro contenedor/posición. */
export function moveNode(root, id, parentId, index) {
  if (id === "root") throw new Error("La página no se puede mover.");
  if (id === parentId || isDescendant(root, id, parentId)) throw new Error("No se puede mover un componente dentro de sí mismo.");
  const node = findNode(root, id);
  const oldParent = findParent(root, id);
  if (!node || !oldParent) throw new Error("Componente no encontrado.");
  let idx = index;
  // Si se mueve dentro del mismo padre hacia adelante, el índice se corre al quitarlo
  if (oldParent.id === parentId && idx != null) {
    const oldIdx = oldParent.children.findIndex((c) => c.id === id);
    if (oldIdx < idx) idx -= 1;
  }
  const parent = findNode(root, parentId);
  const rule = checkAccept(parent.type, node.type);
  if (!rule.ok) throw new Error(rule.reason);
  return insertNode(removeNode(root, id), parentId, idx, node);
}

/** Valida un árbol importado (estructura y tipos). Lanza error con mensaje claro. */
export function validateTree(node, path = "raíz") {
  if (!node || typeof node !== "object") throw new Error(`Nodo inválido en ${path}.`);
  if (!CATALOG[node.type]) throw new Error(`Tipo desconocido "${node.type}" en ${path}.`);
  if (typeof node.id !== "string") throw new Error(`Nodo sin id en ${path}.`);
  if (!Array.isArray(node.children)) node.children = [];
  if (typeof node.props !== "object" || node.props === null) node.props = {};
  node.children.forEach((c, i) => validateTree(c, `${path} › ${node.type}[${i}]`));
  return node;
}

export function countNodes(node) {
  return 1 + (node.children || []).reduce((a, c) => a + countNodes(c), 0);
}
