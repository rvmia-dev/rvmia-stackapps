import { defineShape } from "../common.js";

export const ER_PALETTE = { id: "entity-relations", name: "Entidad · relación · datos" };
export const ER_SHAPES = [
  defineShape("er.entity", "Entidad", { variant: "entity", icon: "database", category: "data", subtitle: "Entidad" }),
  defineShape("er.weak-entity", "Entidad débil", { variant: "weak-entity", icon: "database", category: "data", subtitle: "Entidad dependiente" }),
  defineShape("er.relationship", "Relación", { variant: "diamond", icon: "git-branch", category: "data", subtitle: "Relación" }),
  defineShape("er.attribute", "Atributo", { variant: "ellipse", icon: "circle-dot", category: "data", subtitle: "Atributo" }),
  defineShape("er.primary-key", "Clave primaria", { variant: "ellipse", icon: "key", category: "data", subtitle: "PK · atributo subrayado en descripción" }),
  defineShape("er.foreign-key", "Clave foránea", { variant: "ellipse", icon: "link", category: "data", subtitle: "FK" }),
  defineShape("er.derived-attribute", "Atributo derivado", { variant: "ellipse-dashed", icon: "calculator", category: "data", subtitle: "Derivado" }),
  defineShape("er.database", "Base de datos", { variant: "cylinder", icon: "database", category: "data", subtitle: "Esquema / catálogo" }),
  defineShape("er.table", "Tabla", { variant: "class", icon: "table", category: "data", subtitle: "Tabla relacional" }),
];
