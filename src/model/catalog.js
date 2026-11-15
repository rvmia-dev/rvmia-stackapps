// MODELO › Catálogo de componentes (metadatos puros, sin React).
// Cada entrada define: etiqueta, categoría, si es contenedor, qué hijos acepta,
// en qué padres puede vivir, el esquema de propiedades (para el Inspector) y sus valores por defecto.

export const CATEGORIES = [
  { key: "layout", label: "Diseño" },
  { key: "form", label: "Formulario" },
  { key: "data", label: "Datos" },
  { key: "general", label: "General" },
];

// Padding interno de contenedores (vacío = el valor por defecto del componente antd)
const PADDING = { name: "padding", label: "Padding interno (px, vacío = por defecto)", type: "number", min: 0, max: 96, allowEmpty: true };

const sel = (...values) => values.map((v) => ({ label: String(v), value: v }));

export const BUTTON_ICONS = ["", "PlusOutlined", "SaveOutlined", "SearchOutlined", "EditOutlined", "DeleteOutlined", "DownloadOutlined", "ReloadOutlined"];

// Propiedades comunes de los campos de formulario
const FIELD_PROPS = [
  { name: "label", label: "Etiqueta", type: "text" },
  { name: "name", label: "Nombre del campo", type: "text" },
  { name: "required", label: "Obligatorio", type: "bool" },
];

export const CATALOG = {
  Page: {
    label: "Página", category: null, container: true, accepts: "any",
    props: [{ name: "title", label: "Título de la vista", type: "text" }, { ...PADDING, label: "Padding del contenedor de página (px)", allowEmpty: false }],
    defaults: { title: "Nueva vista", padding: 16 },
  },

  // ───── Diseño
  Row: {
    label: "Fila (Row)", category: "layout", icon: "ColumnWidthOutlined", container: true,
    accepts: ["Col"], wrapWith: "Col",
    props: [
      { name: "gutter", label: "Separación (px)", type: "number", min: 0, max: 64 },
      { name: "justify", label: "Justificar", type: "select", options: sel("start", "center", "end", "space-between", "space-around") },
      { name: "align", label: "Alinear", type: "select", options: sel("top", "middle", "bottom") },
    ],
    defaults: { gutter: 16, justify: "start", align: "top" },
    initialChildren: [{ type: "Col", props: { span: 12 } }, { type: "Col", props: { span: 12 } }],
  },
  Col: {
    label: "Columna (Col)", category: "layout", icon: "BorderVerticleOutlined", container: true,
    accepts: "any", parents: ["Row"],
    props: [
      { name: "span", label: "Ancho escritorio (1-24)", type: "number", min: 1, max: 24 },
      { name: "md", label: "Ancho tablet (1-24)", type: "number", min: 1, max: 24 },
      { name: "xs", label: "Ancho celular (1-24)", type: "number", min: 1, max: 24 },
      PADDING,
    ],
    defaults: { span: 12, md: 12, xs: 24 },
  },
  Card: {
    label: "Tarjeta (Card)", category: "layout", icon: "CreditCardOutlined", container: true, accepts: "any",
    props: [
      { name: "title", label: "Título", type: "text" },
      { name: "size", label: "Tamaño", type: "select", options: sel("default", "small") },
      { name: "bordered", label: "Con borde", type: "bool" },
      PADDING,
    ],
    defaults: { title: "Tarjeta", size: "default", bordered: true },
  },
  Tabs: {
    label: "Pestañas (Tabs)", category: "layout", icon: "FolderOutlined", container: true,
    accepts: ["TabPane"], wrapWith: "TabPane",
    props: [{ name: "type", label: "Estilo", type: "select", options: sel("line", "card") }],
    defaults: { type: "line" },
    initialChildren: [{ type: "TabPane", props: { label: "General" } }, { type: "TabPane", props: { label: "Detalle" } }],
  },
  TabPane: {
    label: "Pestaña", category: "layout", icon: "FileOutlined", container: true, accepts: "any", parents: ["Tabs"],
    props: [{ name: "label", label: "Título de la pestaña", type: "text" }, PADDING],
    defaults: { label: "Pestaña" },
  },
  Space: {
    label: "Grupo (Space)", category: "layout", icon: "PicCenterOutlined", container: true, accepts: "any",
    props: [
      { name: "direction", label: "Dirección", type: "select", options: sel("horizontal", "vertical") },
      { name: "size", label: "Espacio", type: "select", options: sel("small", "middle", "large") },
      { name: "wrap", label: "Ajustar en varias líneas", type: "bool" },
      PADDING,
    ],
    defaults: { direction: "horizontal", size: "middle", wrap: true },
  },
  Divider: {
    label: "Separador", category: "layout", icon: "LineOutlined", container: false,
    props: [
      { name: "text", label: "Texto", type: "text" },
      { name: "orientation", label: "Posición del texto", type: "select", options: sel("left", "center", "right") },
    ],
    defaults: { text: "", orientation: "left" },
  },
  Modal: {
    label: "Modal", category: "layout", icon: "BlockOutlined", container: true, accepts: "any",
    props: [
      { name: "title", label: "Título", type: "text" },
      { name: "okText", label: "Texto botón aceptar", type: "text" },
      { name: "cancelText", label: "Texto botón cancelar", type: "text" },
      { name: "width", label: "Ancho (px)", type: "number", min: 300, max: 1400 },
      PADDING,
    ],
    defaults: { title: "Título del modal", okText: "Guardar", cancelText: "Cancelar", width: 640 },
  },

  // ───── Formulario
  Form: {
    label: "Formulario", category: "form", icon: "FormOutlined", container: true, accepts: "any",
    props: [{ name: "layout", label: "Disposición", type: "select", options: sel("vertical", "horizontal", "inline") }, PADDING],
    defaults: { layout: "vertical" },
  },
  Input: {
    label: "Texto", category: "form", icon: "EditOutlined",
    props: [...FIELD_PROPS, { name: "placeholder", label: "Ayuda (placeholder)", type: "text" }],
    defaults: { label: "Nombre", name: "nombre", required: false, placeholder: "Escriba..." },
  },
  TextArea: {
    label: "Texto largo", category: "form", icon: "AlignLeftOutlined",
    props: [...FIELD_PROPS, { name: "placeholder", label: "Ayuda (placeholder)", type: "text" }, { name: "rows", label: "Filas", type: "number", min: 1, max: 20 }],
    defaults: { label: "Observaciones", name: "observaciones", required: false, placeholder: "", rows: 3 },
  },
  InputNumber: {
    label: "Número", category: "form", icon: "NumberOutlined",
    props: [...FIELD_PROPS, { name: "min", label: "Mínimo", type: "number" }, { name: "max", label: "Máximo", type: "number" }],
    defaults: { label: "Cantidad", name: "cantidad", required: false, min: 0, max: 999999 },
  },
  Select: {
    label: "Lista (Select)", category: "form", icon: "DownSquareOutlined",
    props: [
      ...FIELD_PROPS,
      { name: "options", label: "Opciones (separadas por coma)", type: "text" },
      { name: "mode", label: "Selección", type: "select", options: [{ label: "única", value: "" }, { label: "múltiple", value: "multiple" }] },
      { name: "placeholder", label: "Ayuda (placeholder)", type: "text" },
    ],
    defaults: { label: "Estado", name: "estado", required: false, options: "Activo,Inactivo", mode: "", placeholder: "Seleccione" },
  },
  DatePicker: {
    label: "Fecha", category: "form", icon: "CalendarOutlined",
    props: [...FIELD_PROPS, { name: "range", label: "Rango de fechas", type: "bool" }],
    defaults: { label: "Fecha", name: "fecha", required: false, range: false },
  },
  Checkbox: {
    label: "Casilla", category: "form", icon: "CheckSquareOutlined",
    props: [{ name: "text", label: "Texto", type: "text" }, { name: "name", label: "Nombre del campo", type: "text" }],
    defaults: { text: "Acepto", name: "acepto" },
  },
  Switch: {
    label: "Interruptor", category: "form", icon: "SwapOutlined",
    props: [...FIELD_PROPS],
    defaults: { label: "Activo", name: "activo", required: false },
  },
  Radio: {
    label: "Opción única (Radio)", category: "form", icon: "CheckCircleOutlined",
    props: [...FIELD_PROPS, { name: "options", label: "Opciones (separadas por coma)", type: "text" }, { name: "button", label: "Estilo botón", type: "bool" }],
    defaults: { label: "Prioridad", name: "prioridad", required: false, options: "Baja,Media,Alta", button: false },
  },

  // ───── Datos
  Table: {
    label: "Tabla", category: "data", icon: "TableOutlined",
    props: [
      { name: "columns", label: "Columnas (separadas por coma)", type: "text" },
      { name: "rows", label: "Filas de ejemplo", type: "number", min: 0, max: 50 },
      { name: "size", label: "Tamaño", type: "select", options: sel("large", "middle", "small") },
      { name: "pageSize", label: "Filas por página", type: "number", min: 1, max: 100 },
    ],
    defaults: { columns: "Código,Nombre,Estado", rows: 3, size: "middle", pageSize: 10 },
  },
  Descriptions: {
    label: "Ficha (Descriptions)", category: "data", icon: "ProfileOutlined",
    props: [
      { name: "title", label: "Título", type: "text" },
      { name: "items", label: "Campos (Etiqueta:Valor;...)", type: "text" },
      { name: "column", label: "Columnas", type: "number", min: 1, max: 4 },
      { name: "bordered", label: "Con borde", type: "bool" },
    ],
    defaults: { title: "", items: "Cliente:ACME S.A.S.;Sede:Principal;Estado:Activo", column: 3, bordered: true },
  },
  Statistic: {
    label: "Indicador", category: "data", icon: "RiseOutlined",
    props: [
      { name: "title", label: "Título", type: "text" },
      { name: "value", label: "Valor", type: "text" },
      { name: "prefix", label: "Prefijo", type: "text" },
      { name: "suffix", label: "Sufijo", type: "text" },
    ],
    defaults: { title: "Órdenes abiertas", value: "128", prefix: "", suffix: "" },
  },
  Tag: {
    label: "Etiqueta (Tag)", category: "data", icon: "TagOutlined",
    props: [
      { name: "text", label: "Texto", type: "text" },
      { name: "color", label: "Color", type: "select", options: sel("default", "blue", "green", "orange", "red", "purple", "gold", "cyan") },
    ],
    defaults: { text: "Pendiente", color: "orange" },
  },
  Alert: {
    label: "Aviso (Alert)", category: "data", icon: "WarningOutlined",
    props: [
      { name: "type", label: "Tipo", type: "select", options: sel("info", "success", "warning", "error") },
      { name: "message", label: "Mensaje", type: "text" },
      { name: "description", label: "Descripción", type: "text" },
      { name: "showIcon", label: "Mostrar ícono", type: "bool" },
    ],
    defaults: { type: "info", message: "Información", description: "", showIcon: true },
  },

  // ───── General
  Title: {
    label: "Título", category: "general", icon: "FontSizeOutlined",
    props: [{ name: "text", label: "Texto", type: "text" }, { name: "level", label: "Nivel", type: "select", options: sel(1, 2, 3, 4, 5) }],
    defaults: { text: "Título", level: 4 },
  },
  Text: {
    label: "Párrafo", category: "general", icon: "FileTextOutlined",
    props: [
      { name: "text", label: "Texto", type: "text" },
      { name: "type", label: "Tono", type: "select", options: [{ label: "normal", value: "" }, ...sel("secondary", "success", "warning", "danger")] },
      { name: "strong", label: "Negrita", type: "bool" },
    ],
    defaults: { text: "Texto de ejemplo", type: "", strong: false },
  },
  Button: {
    label: "Botón", category: "general", icon: "AimOutlined",
    props: [
      { name: "text", label: "Texto", type: "text" },
      { name: "type", label: "Tipo", type: "select", options: sel("primary", "default", "dashed", "link", "text") },
      { name: "danger", label: "Peligro", type: "bool" },
      { name: "icon", label: "Ícono", type: "select", options: BUTTON_ICONS.map((v) => ({ label: v || "(ninguno)", value: v })) },
      { name: "block", label: "Ancho completo", type: "bool" },
    ],
    defaults: { text: "Guardar", type: "primary", danger: false, icon: "SaveOutlined", block: false },
  },
};

/** Lista de tipos de una categoría para la paleta. */
export function typesByCategory(category) {
  return Object.entries(CATALOG)
    .filter(([, def]) => def.category === category)
    .map(([type, def]) => ({ type, ...def }));
}

/** "A, B ,C" → ["A","B","C"] (sin vacíos). */
export function parseList(str) {
  return String(str ?? "").split(",").map((s) => s.trim()).filter(Boolean);
}

/** "Etiqueta:Valor;Otra:Valor" → [{label, value}] */
export function parsePairs(str) {
  return String(str ?? "").split(";").map((p) => p.trim()).filter(Boolean).map((p) => {
    const i = p.indexOf(":");
    return i < 0 ? { label: p, value: "" } : { label: p.slice(0, i).trim(), value: p.slice(i + 1).trim() };
  });
}

/**
 * Padding de un contenedor. El valor guardado puede ser:
 *   ""/null → por defecto del componente  ·  número → igual en los 4 lados  ·  { t, r, b, l } → por lado
 * Devuelve lo que acepta style.padding: número, "8px 16px 8px 16px" o undefined.
 */
export function paddingOf(props) {
  const v = props?.padding;
  if (v === "" || v == null) return undefined;
  if (typeof v === "object") {
    const side = (x) => { const n = Number(x); return Number.isFinite(n) && n >= 0 ? n : 0; };
    const [t, r, b, l] = [side(v.t), side(v.r), side(v.b), side(v.l)];
    return t === r && r === b && b === l ? t : `${t}px ${r}px ${b}px ${l}px`;
  }
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? n : undefined;
}

/** Padding como literal de código JSX: 16  ó  "8px 16px 8px 16px". */
export function paddingJsx(value) {
  return typeof value === "string" ? JSON.stringify(value) : String(value);
}

/** Normaliza a { t, r, b, l } para editar por lado. */
export function paddingSides(value, fallback = 0) {
  if (value && typeof value === "object") return { t: Number(value.t) || 0, r: Number(value.r) || 0, b: Number(value.b) || 0, l: Number(value.l) || 0 };
  const n = value === "" || value == null ? fallback : Number(value) || 0;
  return { t: n, r: n, b: n, l: n };
}
