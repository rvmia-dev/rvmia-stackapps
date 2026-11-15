import { defineShape } from "../common.js";

export const UML_PALETTE = { id: "uml", name: "UML · software y procesos" };
export const UML_SHAPES = [
  defineShape("uml.actor", "Actor", { variant: "actor", icon: "user", category: "uml", subtitle: "Rol externo" }),
  defineShape("uml.use-case", "Caso de uso", { variant: "ellipse", icon: "workflow", category: "uml", subtitle: "Funcionalidad" }),
  defineShape("uml.class", "Clase", { variant: "class", icon: "code", category: "uml", subtitle: "Clase · atributos · operaciones" }),
  defineShape("uml.object", "Objeto", { variant: "class", icon: "box", category: "uml", subtitle: "instancia: Clase" }),
  defineShape("uml.interface", "Interfaz", { variant: "component", icon: "panels", category: "uml", subtitle: "Contrato" }),
  defineShape("uml.component", "Componente", { variant: "component", icon: "box", category: "uml", subtitle: "Módulo" }),
  defineShape("uml.package", "Paquete", { variant: "package", icon: "folder", category: "uml", subtitle: "Namespace" }),
  defineShape("uml.activity", "Actividad", { variant: "square", icon: "activity", category: "uml", subtitle: "Actividad / proceso" }),
  defineShape("uml.state", "Estado", { variant: "square", icon: "circle-dot", category: "uml", subtitle: "Estado del objeto" }),
  defineShape("uml.initial", "Estado inicial", { variant: "circle", icon: "play", category: "uml", subtitle: "Inicio" }),
  defineShape("uml.final", "Estado final", { variant: "circle", icon: "circle-check", category: "uml", subtitle: "Fin" }),
  defineShape("uml.note", "Nota / restricción", { variant: "note", icon: "file", category: "uml", subtitle: "Nota" }),
  defineShape("uml.artifact", "Artefacto", { variant: "component", icon: "file", category: "uml", subtitle: "Archivo desplegable" }),
];
