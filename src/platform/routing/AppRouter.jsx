import React from "react";
import { APP_ROUTES } from "./appRoutes.js";
import { useAppRoute } from "./useAppRoute.js";
import StackAppsShell from "../layout/StackAppsShell.jsx";
import AppsIndexPage from "../../apps/launcher/pages/AppsIndexPage.jsx";
import SwFlowsDesingApp from "../../apps/sw-flows-desing/SwFlowsDesingApp.jsx";
import SwViewsDesingApp from "../../apps/sw-views-desing/SwViewsDesingApp.jsx";
import TechnicalDrawingApp from "../../apps/technical-drawing/TechnicalDrawingApp.jsx";
import IndustrialDesignApp from "../../apps/industrial-design/IndustrialDesignApp.jsx";

export default function AppRouter() {
  const route = useAppRoute();
  if (route === APP_ROUTES.flows) return <StackAppsShell currentApp="flows"><SwFlowsDesingApp /></StackAppsShell>;
  if (route === APP_ROUTES.views) return <StackAppsShell currentApp="views"><SwViewsDesingApp /></StackAppsShell>;
  if (route === APP_ROUTES.drafting) return <StackAppsShell currentApp="drafting"><TechnicalDrawingApp /></StackAppsShell>;
  if (route === APP_ROUTES.industrial) return <StackAppsShell currentApp="industrial"><IndustrialDesignApp /></StackAppsShell>;
  return <StackAppsShell><AppsIndexPage /></StackAppsShell>;
}
