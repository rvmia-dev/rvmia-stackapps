import { describe, expect, it } from "vitest";
import { APP_ROUTES, normalizePath } from "../appRoutes.js";
import { STACK_APPS } from "../../../apps/launcher/model/apps.js";

describe("Stack Apps registry and routing", () => {
  it("exposes the two independent apps with their requested ids", () => {
    expect(STACK_APPS.map((app) => app.id)).toEqual(["sw-flows-desing", "sw-views-desing"]);
    expect(STACK_APPS.map((app) => app.route)).toEqual([APP_ROUTES.flows, APP_ROUTES.views]);
  });

  it("normalizes app paths and sends unknown paths to the launcher", () => {
    expect(normalizePath("/apps/sw-flows-desing/")).toBe(APP_ROUTES.flows);
    expect(normalizePath("/apps/sw-views-desing")).toBe(APP_ROUTES.views);
    expect(normalizePath("/ruta-no-existente")).toBe(APP_ROUTES.home);
  });
});
