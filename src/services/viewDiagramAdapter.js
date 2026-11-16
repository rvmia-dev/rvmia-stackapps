import { createId } from "../tools/diagramador/core/model/id.js";
import { T } from "../model/flowToViews.js";

export const STACK_INTERCHANGE_FORMAT = "RVMIA-stack-apps";
export const STACK_INTERCHANGE_VERSION = 1;
// Marca anterior de formato: se conserva únicamente para abrir exportaciones ya existentes.
export const LEGACY_STACK_INTERCHANGE_FORMAT = "jag-stack-apps";
export const LEGACY_DESIGNER_FILE_FORMAT = "jag-disenador-vistas";

function visit(node, fn) {
  if (!node || typeof node !== "object") return;
  fn(node);
  (Array.isArray(node.children) ? node.children : []).forEach((child) => visit(child, fn));
}

function screenFields(frame) {
  const fields = [];
  visit(frame.tree, (node) => {
    if (["Input", "InputNumber", "TextArea", "Select", "Radio", "Checkbox", "Switch", "DatePicker"].includes(node.type)) {
      const label = node.props?.label || node.props?.text || node.props?.name;
      if (label) fields.push(`${label}: ${node.type === "InputNumber" ? "número" : node.type === "DatePicker" ? "fecha" : "texto"}`);
    }
  });
  return [...new Set(fields)].join("\n");
}

function buttonLabels(frame) {
  const labels = [];
  visit(frame.tree, (node) => {
    if (node.type === "Button" && node.props?.text) labels.push(String(node.props.text));
  });
  return labels;
}

/** Convierte frames en pantallas/nodos del diagrama, conservando cada árbol completo como metadata importable. */
export function projectToDiagram(project) {
  const frames = Array.isArray(project?.frames) ? project.frames : [];
  const nodes = [];
  const edges = [];
  const screenByFrame = new Map();
  frames.forEach((frame, index) => {
    const id = frame.auto?.nodeId || createId("screen");
    const screen = { id, type: T.screen, position: { x: 160, y: 100 + index * 180 }, data: { label: frame.name || `Pantalla ${index + 1}`, subtitle: frame.device || "", description: screenFields(frame), viewFrame: structuredClone(frame) } };
    nodes.push(screen);
    screenByFrame.set(frame.id, screen);
  });
  for (const frame of frames) {
    const source = screenByFrame.get(frame.id);
    const labels = buttonLabels(frame);
    for (const targetFrame of frames) {
      if (targetFrame.id === frame.id || !labels.some((text) => text.includes(targetFrame.name))) continue;
      const target = screenByFrame.get(targetFrame.id);
      if (!edges.some((edge) => edge.source === source.id && edge.target === target.id)) edges.push({ id: createId("edge"), source: source.id, sourcePort: "out", target: target.id, targetPort: "in", data: { label: labels.find((text) => text.includes(targetFrame.name)) || "", dashed: false } });
    }
  }
  return { id: createId("diagram"), name: project.name || "Vistas exportadas", version: 1, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), nodes, edges };
}

export function isStackInterchange(value) {
  return [STACK_INTERCHANGE_FORMAT, LEGACY_STACK_INTERCHANGE_FORMAT].includes(value?.format)
    && value?.version === STACK_INTERCHANGE_VERSION;
}

