import { describe, expect, it } from "vitest";
import "../index.js";
import { listPalettes } from "../registry.js";
import { ICONS } from "../icons.js";

describe("catálogo de ingeniería", () => {
  const palettes = listPalettes();
  const shapes = palettes.flatMap((palette) => palette.shapes);

  it("registra proveedores cloud, arquitectura IA, UML, ER, redes, automatización y HVAC", () => {
    const ids = palettes.map((palette) => palette.id);
    expect(ids).toEqual(expect.arrayContaining(["azure", "aws", "digitalocean", "ai", "uml", "entity-relations", "network", "industrial", "industrial-control", "industrial-instrumentation", "industrial-drives", "industrial-protocols", "software-architecture", "software-delivery", "collaboration", "hvac-equipment", "hvac-air", "hvac-refrigerant", "hvac-controls", "hvac-safety"]));
    expect(shapes.length).toBeGreaterThan(190);
    expect(shapes.filter((shape) => shape.type.startsWith("hvac.")).length).toBe(52);
  });

  it("cada figura tiene campos, puertos conectables e icono válido", () => {
    for (const shape of shapes) {
      expect(shape.fields.length, shape.type).toBeGreaterThan(0);
      expect(shape.ports.some((port) => port.kind === "in"), shape.type).toBe(true);
      expect(shape.ports.some((port) => port.kind === "out"), shape.type).toBe(true);
      const key = shape.defaults.icon.replace(/-([a-z])/g, (_match, char) => char.toUpperCase());
      expect(Boolean(ICONS[shape.defaults.icon] || ICONS[key]), `${shape.type} → ${shape.defaults.icon}`).toBe(true);
    }
  });
});



