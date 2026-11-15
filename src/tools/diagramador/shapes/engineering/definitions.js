import { defineShape } from "../common.js";

export const INDUSTRIAL_PALETTE = { id: "engineering-handling", name: "Ingeniería · manejo de materiales" };
export const INDUSTRIAL_SHAPES = [
  defineShape("engineering.conveyor", "Transportador", { variant: "duct", icon: "arrow-right-left", category: "industrial", subtitle: "Movimiento de material" }),
];
