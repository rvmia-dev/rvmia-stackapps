// VD/A04: los tipos de nodo que lee flowToViews (T) deben existir en la herramienta de flujos.
// Si alguien renombra una figura en src/tools/diagramador/shapes, esta prueba lo avisa.
import { describe, expect, it } from "vitest";
import { getShape } from "@diagramador/shapes/registry.js";
import { T } from "../flowToViews.js";

describe("contrato diagrama → vistas", () => {
  it.each(Object.entries(T))("el tipo %s (%s) está registrado en la herramienta", (_key, type) => {
    expect(getShape(type)).not.toBeNull();
  });
});
