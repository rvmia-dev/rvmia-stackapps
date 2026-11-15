import { ApartmentOutlined, LayoutOutlined } from "@ant-design/icons";
import { APP_ROUTES } from "../../../platform/routing/appRoutes.js";

export const STACK_APPS = Object.freeze([
  { id: "sw-flows-desing", name: "sw-flows-desing", title: "Diseñador de diagramas de flujo", description: "Crea, edita y exporta diagramas de procesos.", route: APP_ROUTES.flows, Icon: ApartmentOutlined, accent: "#2563eb" },
  { id: "sw-views-desing", name: "sw-views-desing", title: "Diseñador de vistas", description: "Diseña pantallas y prototipos de interfaz con componentes reutilizables.", route: APP_ROUTES.views, Icon: LayoutOutlined, accent: "#0f766e" },
]);
