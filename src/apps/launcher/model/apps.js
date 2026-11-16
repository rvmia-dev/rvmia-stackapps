import { ApartmentOutlined, LayoutOutlined, CompassOutlined, SettingOutlined } from "@ant-design/icons";
import { APP_ROUTES } from "../../../platform/routing/appRoutes.js";

export const STACK_APPS = Object.freeze([
  { id: "sw-flows-desing", name: "sw-flows-desing", title: "Diseñador de diagramas de flujo", description: "Crea, edita y exporta diagramas de procesos.", route: APP_ROUTES.flows, Icon: ApartmentOutlined, accent: "#67955a" },
  { id: "sw-views-desing", name: "sw-views-desing", title: "Diseñador de vistas", description: "Diseña pantallas y prototipos de interfaz con componentes reutilizables.", route: APP_ROUTES.views, Icon: LayoutOutlined, accent: "#354659" },
  { id: "industrial-design", name: "industrial-design", title: "Diseño industrial", description: "Esquemas eléctricos, catálogo de automatización, PLC Ladder y pantallas SCADA.", route: APP_ROUTES.industrial, Icon: SettingOutlined, accent: "#83aa70" },
  { id: "technical-drawing-2d", name: "technical-drawing-2d", title: "Dibujo técnico 2D", description: "Crea y edita planos vectoriales con capas, cotas, precisión y archivos DXF.", route: APP_ROUTES.drafting, Icon: CompassOutlined, accent: "#67955a" },
]);

