import { describe, expect, it } from "vitest";
import "@diagramador/shapes/index.js";
import { diagramaDesdeJson } from "../localDiagramFile.js";
import { diagramaDesdeHtml } from "../htmlImport.js";

describe("importación de archivos Stack Apps y RVMIA", () => {
  it("convierte el JSON v2 de proyectos de vistas en pantallas del diagrama", () => {
    const input = { format: "RVMIA-disenador-vistas", version: 2, project: { version: 2, name: "Proyecto", activeId: "f1", frames: [{ id: "f1", name: "Pantalla inicial", device: "desktop", tree: { id: "root", type: "Page", props: { title: "Pantalla inicial" }, children: [] } }] } };
    const diagram = diagramaDesdeJson(JSON.stringify(input));
    expect(diagram.nodes).toHaveLength(1);
    expect(diagram.nodes[0].type).toBe("n8n.screen");
    expect(diagram.nodes[0].data.viewFrame.name).toBe("Pantalla inicial");
  });

  it("lee nodos y flechas del bloque editable en HTML", () => {
    const source = { id: "demo", name: "Demo", nodes: [{ id: "a", type: "RVMIA.circle", position: { x: 10, y: 20 }, data: { label: "Inicio" } }, { id: "b", type: "n8n.multibranch", position: { x: 30, y: 40 }, data: { label: "Decidir" } }], edges: [{ id: "e1", source: "a", sourcePort: "out", target: "b", targetPort: "in", data: { label: "sigue", dashed: false } }] };
    const html = `<html><body><script type="application/json" id="df-import-data">${JSON.stringify(source)}</script></body></html>`;
    const diagram = diagramaDesdeHtml(html);
    expect(diagram.nodes.map((node) => node.type)).toEqual(["RVMIA.circle", "n8n.multibranch"]);
    expect(diagram.edges).toHaveLength(1);
    expect(diagram.edges[0].data.label).toBe("sigue");
  });
});

