import { NODE_SIZE } from "@diagramador/config/constants.js";
import { BASE_FIELDS } from "./fields.js";

export const ENGINEERING_PORTS = [
  { id: "in", side: "left", kind: "in", role: "main" },
  { id: "in-top", side: "top", kind: "in", role: "main" },
  { id: "out", side: "right", kind: "out", role: "main" },
  { id: "out-bottom", side: "bottom", kind: "out", role: "main" },
];

export function defineShape(type, name, { variant = "square", icon = "settings", category = "integration", subtitle = "", size = NODE_SIZE.standard, ports = ENGINEERING_PORTS, description = "" } = {}) {
  return { type, name, variant, size, ports: ports.map((port) => ({ ...port })), defaults: { label: name, subtitle, icon, category, description }, fields: BASE_FIELDS };
}
