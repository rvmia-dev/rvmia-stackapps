import { describe, expect, it } from "vitest";
import { projectToDiagram } from "../viewDiagramAdapter.js";
import { syncFlow } from "../../model/flowToViews.js";

describe("Stack Apps JSON interchange", () => {
  it("exports view frames as screen nodes and restores the complete editable tree", () => {
    const tree = { id: "root", type: "Page", props: { title: "Bandeja" }, children: [{ id: "field", type: "Input", props: { label: "Cliente" }, children: [] }] };
    const project = { version: 2, name: "Compras", activeId: "f1", frames: [{ id: "f1", name: "Bandeja", device: "desktop", tree }] };
    const diagram = projectToDiagram(project);
    expect(diagram.nodes).toHaveLength(1);
    expect(diagram.nodes[0].type).toBe("n8n.screen");
    const imported = syncFlow({ ...project, frames: [] }, diagram);
    expect(imported.frames).toHaveLength(1);
    expect(imported.frames[0].tree).toEqual(tree);
  });

  it("converts a flow screen and its typed description into editable controls", () => {
    const diagram = { nodes: [{ id: "screen-1", type: "n8n.screen", position: { x: 0, y: 0 }, data: { label: "Alta", description: "Cliente: texto\nFecha: fecha" } }], edges: [] };
    const imported = syncFlow({ version: 2, name: "Vacío", frames: [], activeId: "" }, diagram);
    const nodeTypes = [];
    const visit = (node) => { nodeTypes.push(node.type); (node.children || []).forEach(visit); };
    visit(imported.frames[0].tree);
    expect(nodeTypes).toContain("Input");
    expect(nodeTypes).toContain("DatePicker");
  });
});
