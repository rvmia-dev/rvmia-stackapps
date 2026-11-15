import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import "@diagramador/shapes/index.js";
import Palette from "../Palette.jsx";

describe("paleta del diagramador", () => {
  it("muestra familias de ingeniería plegadas y permite desplegarlas", () => {
    const { container } = render(<Palette onAdd={vi.fn()} />);
    const groups = [...container.querySelectorAll(".paletteGroup")];
    expect(groups.length).toBeGreaterThan(10);
    expect(groups.every((group) => !group.open)).toBe(true);
    const summary = screen.getByText("HVAC · equipment");
    fireEvent.click(summary);
    expect(summary.closest("details").open).toBe(true);
    expect(screen.getByText("Unidad manejadora (AHU)")).toBeInTheDocument();
  });

  it("busca por nombre/tipo y abre la familia coincidente", () => {
    const { container } = render(<Palette onAdd={vi.fn()} />);
    fireEvent.change(screen.getByLabelText("Buscar nodos"), { target: { value: "digitalocean.droplet" } });
    const groups = [...container.querySelectorAll(".paletteGroup")];
    expect(groups).toHaveLength(1);
    expect(groups[0].open).toBe(true);
    expect(screen.getByText("Droplet")).toBeInTheDocument();
  });
});
