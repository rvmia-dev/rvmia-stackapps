---
name: rvmia-frontend-architecture
description: Use for any implementation, refactor, bug fix, or review in the RVMIA apps stack, especially React canvases, industrial design, flow diagrams, technical drawing, shared interaction tools, or panel layouts. Requires inspecting existing modules and reusing the established layered architecture before editing.
---

# Arquitectura frontend RVMIA

## Antes de editar

1. Read the repository `AGENTS.md` and the target app's entry point, styles, models, and controllers.
2. Search the flow designer and other apps for an existing interaction or reusable component before building a new one. Prefer the flow designer's proven canvas gestures, `SidePanel`, and editor controls where the behavior matches.
3. Identify the model, controller, and view responsibilities affected. Keep domain calculations and transformations out of JSX; keep persistence, browser APIs, and exports behind services/adapters when shared or substantial.
4. Preserve all operational features and existing user data. A visual cleanup is not permission to remove catalog items, programming functions, or editor tools.

## Layer boundaries

- **Model/domain:** entity schemas, validation, geometry, catalog metadata, and pure transformations.
- **Controller:** React hooks or controller modules that coordinate selection, pointer/keyboard gestures, history, and app state.
- **View:** reusable React components with semantic controls and accessible labels; presentation only.
- **Services/adapters:** local storage, import/export, firmware/device IO, and other browser or external APIs.

When behavior is used by multiple apps, extract it to a shared module with an app-neutral API. Avoid importing one app's private controller into another app; shared UI components are acceptable when their styles and contracts are respected.

## Canvas and entity rules

- Use pointer capture on the canvas surface for drags so gestures continue across nodes and lines. Support cancellation, pan from any hit target, zoom around the pointer, and keyboard alternatives.
- Keep a clear movement threshold so a click selects and a drag moves. Selection by area and modifier-assisted multi-select must not corrupt history.
- Preserve the graph model: equipment is a device/node; wires, cables, ducts, trays, and conduit are route entities created by line tools.
- A product in a catalog that represents a line activates/selects its line tool. It must not be placed as a device/node.
- Keep panels dockable/resizable and recoverable after collapse. Use the flow designer `SidePanel` contract for consistent pointer and keyboard resizing.

## Error handling and code quality

- Use `async`/`await` and `try/catch` for asynchronous work and browser IO. Log errors with a stable feature code via `console.error`, provide actionable user feedback, and return/propagate an explicit failure rather than swallowing it.
- Validate imported/user-provided values at boundaries. Avoid silently coercing invalid data into operational state.
- Extract repeated logic into named helpers/hooks/components. Use descriptive names and add comments for non-obvious constraints, not routine syntax.
- Never introduce attribution or author residue into product UI, source comments, assets, or metadata.

## Before completion

Inspect the diff for unrelated removals and regressions, then run the repository build command when dependencies are installed. Report changed files, behavior, verification result, and any limitation explicitly.
