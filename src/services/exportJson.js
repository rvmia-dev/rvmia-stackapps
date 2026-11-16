// SERVICIO › Exportar / importar el proyecto (todos los frames) como JSON reimportable.
import { normalizeProject } from "../model/project.js";
import { isStackInterchange, LEGACY_DESIGNER_FILE_FORMAT, projectToDiagram, STACK_INTERCHANGE_FORMAT, STACK_INTERCHANGE_VERSION } from "./viewDiagramAdapter.js";

export const FORMAT = "RVMIA-disenador-vistas";
export const FORMAT_VERSION = 2;

export function toJson(project) {
  return JSON.stringify({ format: STACK_INTERCHANGE_FORMAT, version: STACK_INTERCHANGE_VERSION, kind: "views-and-flow", exportedAt: new Date().toISOString(), project, diagram: projectToDiagram(project) }, null, 2);
}

/** Acepta v2 (proyecto), v1 ({ tree }) y un árbol suelto. */
export function fromJson(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error("El archivo no es un JSON válido.");
  }
  const body = [FORMAT, LEGACY_DESIGNER_FILE_FORMAT].includes(data?.format) || isStackInterchange(data)
    ? data.project || data.tree
    : data;
  if (!body || (body.type !== "Page" && !Array.isArray(body.frames))) throw new Error("El JSON no corresponde a un proyecto del diseñador.");
  return normalizeProject(body);
}

