export const APP_ROUTES = Object.freeze({
  home: "/",
  flows: "/apps/sw-flows-desing",
  views: "/apps/sw-views-desing",
  drafting: "/apps/dibujo-tecnico-2d",
  industrial: "/apps/diseno-industrial",
});

export function normalizePath(pathname) {
  if (typeof pathname !== "string" || !pathname.trim()) return APP_ROUTES.home;
  const clean = pathname.split("?")[0].replace(/\/+$/, "") || APP_ROUTES.home;
  return Object.values(APP_ROUTES).includes(clean) ? clean : APP_ROUTES.home;
}
