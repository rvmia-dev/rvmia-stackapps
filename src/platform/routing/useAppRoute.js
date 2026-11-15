import { useSyncExternalStore } from "react";
import { normalizePath } from "./appRoutes.js";

const subscribe = (onChange) => {
  window.addEventListener("popstate", onChange);
  return () => window.removeEventListener("popstate", onChange);
};
const getPath = () => window.location.pathname;

export function navigateTo(path, { replace = false } = {}) {
  try {
    const url = new URL(path, window.location.origin);
    if (url.origin !== window.location.origin) throw new Error("La navegación debe permanecer en Stack Apps.");
    window.history[replace ? "replaceState" : "pushState"]({}, "", url.pathname);
    window.dispatchEvent(new PopStateEvent("popstate"));
  } catch (error) {
    console.error("[STACK APPS › NAVEGACIÓN]", error);
  }
}

export function useAppRoute() {
  return normalizePath(useSyncExternalStore(subscribe, getPath, () => "/"));
}
