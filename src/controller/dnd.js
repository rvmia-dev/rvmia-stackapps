// CONTROLADOR › Arrastrar y soltar (HTML5 nativo, sin librerías).
const MIME = "application/x-RVMIA-vista";

// Algunos navegadores no dejan leer dataTransfer durante dragover: se guarda copia en memoria.
let current = null;

export function startDragNew(e, type) {
  current = { kind: "new", type };
  e.dataTransfer.setData(MIME, JSON.stringify(current));
  e.dataTransfer.setData("text/plain", type);
  e.dataTransfer.effectAllowed = "copy";
}

export function startDragMove(e, id) {
  e.stopPropagation();
  current = { kind: "move", id };
  e.dataTransfer.setData(MIME, JSON.stringify(current));
  e.dataTransfer.setData("text/plain", id);
  e.dataTransfer.effectAllowed = "move";
}

export function readDrag(e) {
  try {
    const raw = e.dataTransfer.getData(MIME);
    return raw ? JSON.parse(raw) : current;
  } catch {
    return current;
  }
}

export function endDrag() {
  current = null;
}

export function isDragging() {
  return !!current;
}

/** Posición relativa del puntero: 'before' o 'after' (horizontal dentro de Row, vertical en el resto). */
export function dropSide(e, horizontal) {
  const r = e.currentTarget.getBoundingClientRect();
  if (horizontal) return e.clientX - r.left < r.width / 2 ? "before" : "after";
  return e.clientY - r.top < r.height / 2 ? "before" : "after";
}

/** Ejecuta el drop: nuevo o mover. */
export function applyDrop(data, actions, parentId, index) {
  if (!data) return;
  if (data.kind === "new") actions.addNew(data.type, parentId, index);
  else if (data.kind === "move") actions.move(data.id, parentId, index);
}

