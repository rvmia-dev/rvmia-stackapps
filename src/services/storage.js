// SERVICIO › Guardado local (navegador). Todo protegido: si el almacenamiento falla, la app sigue.
import { normalizeProject } from "../model/project.js";

const KEY = "disenador-vistas:actual";
const KEY_LIST = "disenador-vistas:guardadas";

export function loadCurrent() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? normalizeProject(JSON.parse(raw)) : null; // migra vistas sueltas (v1) a proyecto
  } catch (err) {
    console.error("[ALMACENAMIENTO › CARGAR]", err);
    return null;
  }
}

export function saveCurrent(project) {
  try {
    localStorage.setItem(KEY, JSON.stringify(project));
    return true;
  } catch (err) {
    console.error("[ALMACENAMIENTO › AUTOGUARDAR]", err);
    return false;
  }
}

/** Proyectos guardados con nombre: { [nombre]: { project, savedAt } } (versiones antiguas: { tree }) */
export function listSaved() {
  try {
    const obj = JSON.parse(localStorage.getItem(KEY_LIST) || "{}");
    return obj && typeof obj === "object" ? obj : {};
  } catch (err) {
    console.error("[ALMACENAMIENTO › LISTAR]", err);
    return {};
  }
}

export function saveNamed(name, project) {
  const all = listSaved();
  all[name] = { project, savedAt: new Date().toISOString() };
  localStorage.setItem(KEY_LIST, JSON.stringify(all)); // el llamador captura el error
}

export function deleteNamed(name) {
  const all = listSaved();
  delete all[name];
  localStorage.setItem(KEY_LIST, JSON.stringify(all));
}
