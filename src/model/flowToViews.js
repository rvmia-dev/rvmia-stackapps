// MODELO › Diagrama de flujo (herramienta src/tools/diagramador) → pantallas (frames). Funciones puras.
//
// Regla principal: SOLO el nodo "Pantalla" (n8n.screen) crea una pantalla. Los demás nodos son la
// LÓGICA que va construyendo esa pantalla: se recorre el flujo desde cada Pantalla hasta llegar a la
// siguiente Pantalla (que se convierte en navegación). Así una pantalla es la suma de lo que el
// usuario hace en ella antes de pasar a otra.
//
//   Pantalla ──► Acción con campos   → sección de formulario (Card) con sus campos y su botón
//            ──► Acción sin campos   → botón de comando en la barra de acciones ("Guardar", "Aprobar")
//            ──► Decisión            → selector del resultado + pestañas con el contenido de cada rama
//            ──► Alerta              → aviso (Alert) en el punto del flujo donde ocurre
//            ──► Disparador          → comando (evento iniciado desde la pantalla)
//            ──► Pantalla            → botón de navegación ("Guardar → Detalle de la orden")
//   Disparador ──► Pantalla          → "Se abre con: …" (evento que abre la pantalla)
//   Pantalla A ··► Pantalla B        → B recibe el botón "Volver a A"
//
// Plantilla de la pantalla según su subtítulo: "listado/consulta/bandeja" → filtros + tabla;
// "detalle/ficha" → ficha de solo lectura; en otro caso, si tiene campos → formulario de datos.
// Campos: en la Descripción, una línea por campo (Cliente: lista (A|B) · Fecha: fecha · Horas: número …).
//
// Proceso en 2 etapas (separadas para probarlas y para la firma de cambios):
//   1) compilePlans(diagram)  → "plan" de cada pantalla: datos puros, sin componentes
//   2) renderPlan(plan)       → árbol de componentes del diseñador
// Importación explícita: el diagrama se transforma a frames; no hay sincronización entre apps.
import { createNode, createRoot } from "./tree.js";
import { createFrame } from "./project.js";
import { migrateDiagramNodeTypes } from "./diagramCompatibility.js";

export const FLOW_FRAME_PREFIX = "flow_";

export const T = {
  screen: "n8n.screen", trigger: "n8n.trigger", action: "n8n.action", decision: "n8n.decision",
  alert: "n8n.alert", agent: "ai.agent", tool: "ai.tool",
};

const txt = (v) => String(v ?? "").trim();
const label = (n) => txt(n?.data?.label) || (n?.type === T.screen ? "Pantalla" : "Paso");

/** Construye un nodo del modelo de vistas con hijos. */
function el(type, props = {}, children = []) {
  const node = createNode(type, props);
  if (children.length) node.children = children;
  return node;
}

/**
 * Vínculo de una propiedad con el diagrama (sincronización bidireccional de textos).
 * spec: { target: "node" | "edge", id, field, fieldIndex?, fieldsCsv?, prefix?, arrow? }
 * Se guarda en node.bind (fuera de props: no se exporta ni aparece en el Inspector).
 */
function bindTo(node, prop, spec) {
  node.bind = { ...(node.bind || {}), [prop]: spec };
  return node;
}

const FIELD_RE = /^\s*[-*•]?\s*([^:]{1,48}?)\s*:\s*(texto\s+largo|texto|n[uú]mero|numero|fecha|rango\s+de\s+fechas|lista|selecci[oó]n|opci[oó]n|radio|s[ií]\s*\/\s*no|interruptor|casilla|correo|email|tel[eé]fono)\s*(?:\(([^)]*)\))?\s*$/i;

const slugName = (s) => txt(s).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-zA-Z0-9]+/g, "_").replace(/^_|_$/g, "").toLowerCase() || "campo";

/** Lee campos y texto de ayuda desde la descripción del nodo. */
export function parseDescription(description) {
  const fields = [];
  const notes = [];
  for (const line of String(description ?? "").split(/\r?\n/)) {
    if (!line.trim()) continue;
    const m = line.match(FIELD_RE);
    if (!m) { notes.push(line.trim()); continue; }
    const name = m[1].trim();
    const kind = m[2].toLowerCase().replace(/\s+/g, " ");
    const opts = (m[3] || "").split(/[|,;]/).map((o) => o.trim()).filter(Boolean);
    fields.push({ label: name, kind, options: opts });
  }
  return { fields, notes };
}

/** Campo del diagrama → componente del diseñador. */
function fieldToNode(f) {
  const n = fieldComponent(f);
  if (f.owner) bindTo(n, n.type === "Checkbox" ? "text" : "label", { target: "node", id: f.owner, field: "description", fieldIndex: f.index });
  return n;
}

function fieldComponent(f) {
  const base = { label: f.label, name: slugName(f.label), required: false };
  const k = f.kind;
  if (k.startsWith("texto largo")) return el("TextArea", { ...base, rows: 3, placeholder: "" });
  if (k.startsWith("texto")) return el("Input", { ...base, placeholder: "" });
  if (/^n[uú]mero|^numero/.test(k)) return el("InputNumber", { ...base, min: 0, max: 999999999 });
  if (k.startsWith("rango")) return el("DatePicker", { ...base, range: true });
  if (k.startsWith("fecha")) return el("DatePicker", { ...base, range: false });
  if (/^(lista|selecci)/.test(k)) return el("Select", { ...base, options: (f.options.length ? f.options : ["Opción 1", "Opción 2"]).join(","), mode: "", placeholder: "Seleccione" });
  if (/^(opci|radio)/.test(k)) return el("Radio", { ...base, options: (f.options.length ? f.options : ["Sí", "No"]).join(","), button: false });
  if (/^(s[ií]|interruptor)/.test(k)) return el("Switch", base);
  if (k.startsWith("casilla")) return el("Checkbox", { text: f.label, name: base.name });
  if (/^(correo|email)/.test(k)) return el("Input", { ...base, placeholder: "nombre@empresa.com" });
  if (/^tel/.test(k)) return el("Input", { ...base, placeholder: "300 000 0000" });
  return el("Input", base);
}

/** Campos en filas de 2 columnas (celular: 1 columna). */
function fieldsGrid(fields) {
  const rows = [];
  for (let i = 0; i < fields.length; i += 2) {
    const pair = fields.slice(i, i + 2).map((f) => {
      const wide = /texto largo/.test(f.kind);
      return el("Col", { span: wide || fields.length === 1 ? 24 : 12, md: wide ? 24 : 12, xs: 24 }, [fieldToNode(f)]);
    });
    rows.push(el("Row", { gutter: 16, justify: "start", align: "top" }, pair));
  }
  return rows;
}


// ───────────────────────── grafo

function graphOf(diagram) {
  const compatibleDiagram = migrateDiagramNodeTypes(diagram);
  const nodes = Array.isArray(compatibleDiagram?.nodes) ? compatibleDiagram.nodes : [];
  const edges = Array.isArray(compatibleDiagram?.edges) ? compatibleDiagram.edges : [];
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const main = edges.filter((e) => !e.data?.dashed && byId.has(e.source) && byId.has(e.target));
  const aux = edges.filter((e) => e.data?.dashed && byId.has(e.source) && byId.has(e.target));
  const outs = (id) => main.filter((e) => e.source === id).sort((a, b) => portRank(a) - portRank(b) || (byId.get(a.target)?.position?.y ?? 0) - (byId.get(b.target)?.position?.y ?? 0));
  const ins = (id) => main.filter((e) => e.target === id);
  return { nodes, byId, main, aux, outs, ins };
}

const portRank = (e) => (e.sourcePort === "true" ? 0 : e.sourcePort === "false" ? 1 : 2);

/** Etiqueta de la rama de una conexión (texto de la conexión o salida true/false de la decisión). */
function branchLabel(edge, source) {
  const own = txt(edge.data?.label);
  if (own) return own;
  if (source?.type === T.decision) {
    if (edge.sourcePort === "true") return txt(source.data?.trueLabel) || "Sí";
    if (edge.sourcePort === "false") return txt(source.data?.falseLabel) || "No";
  }
  return "";
}

/** Plantilla de la pantalla según su subtítulo / descripción. */
function templateOf(screen, fields) {
  const hint = `${txt(screen.data?.subtitle)} ${txt(screen.data?.description)}`.toLowerCase();
  if (/listado|lista de|consulta|bandeja|buscar|b[uú]squeda|reporte/.test(hint)) return "list";
  if (/detalle|ficha|resumen|ver /.test(hint)) return "detail";
  return fields.length ? "form" : "blank";
}

const TEMPLATE_LABEL = { list: "Listado", detail: "Detalle", form: "Formulario", blank: "Pantalla" };

// ───────────────────────── etapa 1: compilar el plan de cada pantalla

const newAcc = () => ({ body: [], commands: [], navs: [] });

/**
 * Recorre el flujo desde `fromId` agregando al acumulador lo que encuentra, hasta toparse con otra
 * Pantalla (navegación). `path` evita ciclos (un bucle en el diagrama no cuelga la generación).
 */
function walk(g, fromId, acc, path, used) {
  for (const edge of g.outs(fromId)) step(g, edge, acc, path, used);
}

function step(g, edge, acc, path, used) {
  const source = g.byId.get(edge.source);
  const t = g.byId.get(edge.target);
  if (!t || path.has(t.id)) return;
  const branch = branchLabel(edge, source);
  if (t.type === T.screen) {
    acc.navs.push({ targetId: t.id, target: label(t), branch });
    return;
  }
  used.add(t.id);
  const next = new Set(path).add(t.id);
  const { fields: rawFields, notes } = parseDescription(t.data?.description);
  const fields = rawFields.map((f, i) => ({ ...f, owner: t.id, index: i }));

  switch (t.type) {
    case T.action: {
      const sub = newAcc();
      walk(g, t.id, sub, next, used);
      if (fields.length) {
        // Acción con campos → sección de formulario; lo que sigue (avisos, decisiones) va después
        acc.body.push({ k: "form", id: t.id, title: label(t), subtitle: txt(t.data?.subtitle), fields, notes, submit: { text: label(t), navs: sub.navs }, commands: sub.commands });
        acc.body.push(...sub.body);
      } else {
        // Acción sin campos → comando (botón) en la barra de acciones
        acc.commands.push({ id: t.id, text: label(t), navs: sub.navs, notes });
        acc.body.push(...sub.body);
        acc.commands.push(...sub.commands);
      }
      break;
    }
    case T.trigger: {
      const sub = newAcc();
      walk(g, t.id, sub, next, used);
      acc.commands.push({ id: t.id, text: label(t), navs: sub.navs, notes });
      acc.body.push(...sub.body);
      acc.commands.push(...sub.commands);
      break;
    }
    case T.decision: {
      const branches = g.outs(t.id).map((e) => {
        const b = newAcc();
        step(g, e, b, next, used);
        return { label: branchLabel(e, t) || label(g.byId.get(e.target)), edgeId: e.id, port: e.sourcePort, ...b };
      });
      acc.body.push({ k: "decision", id: t.id, title: label(t), subtitle: txt(t.data?.subtitle), fields, notes, branches });
      break;
    }
    case T.alert: {
      acc.body.push({ k: "alert", id: t.id, title: label(t), text: [txt(t.data?.subtitle), ...notes].filter(Boolean).join(" · "), after: branch });
      walk(g, t.id, acc, next, used); // el flujo sigue en el mismo nivel
      break;
    }
    case T.agent: {
      const tools = g.aux.filter((auxEdge) => auxEdge.source === t.id)
        .map((auxEdge) => g.byId.get(auxEdge.target))
        .filter(Boolean)
        .map((node) => ({ label: label(node), detail: txt(node.data?.subtitle) || "conectado" }));
      const sub = newAcc();
      walk(g, t.id, sub, next, used);
      acc.body.push({ k: "process", id: t.id, title: label(t), subtitle: txt(t.data?.subtitle), fields, notes, tools, submit: { text: "Ejecutar", navs: sub.navs } });
      acc.body.push(...sub.body);
      acc.commands.push(...sub.commands);
      break;
    }
    default:
      break; // Los nodos de herramienta son auxiliares; los tipos desconocidos se ignoran.
  }
}

/** Pantallas en el orden del flujo (recorrido en anchura desde los disparadores / raíces). */
function screenOrder(g) {
  const screens = g.nodes.filter((n) => n.type === T.screen);
  const indeg = new Map(g.nodes.map((n) => [n.id, 0]));
  g.main.forEach((e) => indeg.set(e.target, (indeg.get(e.target) || 0) + 1));
  const roots = g.nodes
    .filter((n) => n.type === T.trigger || indeg.get(n.id) === 0)
    .sort((a, b) => (a.position?.x ?? 0) - (b.position?.x ?? 0) || (a.position?.y ?? 0) - (b.position?.y ?? 0));
  const seen = new Set();
  const order = [];
  const queue = [...roots];
  while (queue.length) {
    const n = queue.shift();
    if (!n || seen.has(n.id)) continue;
    seen.add(n.id);
    if (n.type === T.screen) order.push(n);
    g.outs(n.id).forEach((e) => queue.push(g.byId.get(e.target)));
  }
  screens.filter((s) => !seen.has(s.id)).sort((a, b) => (a.position?.x ?? 0) - (b.position?.x ?? 0)).forEach((s) => order.push(s));
  return order;
}

/** Todas las navegaciones de un plan (incluidas las de botones y ramas). */
function navsOf(acc) {
  const list = [...acc.navs, ...acc.commands.flatMap((c) => c.navs)];
  for (const b of acc.body) {
    if (b.submit) list.push(...b.submit.navs);
    if (b.commands) list.push(...b.commands.flatMap((c) => c.navs));
    if (b.branches) b.branches.forEach((br) => list.push(...navsOf(br)));
  }
  return list;
}

/**
 * Etapa 1. Devuelve { plans, unassigned }:
 *   plans: un plan por Pantalla, en orden de flujo
 *   unassigned: nodos de lógica que no cuelgan de ninguna Pantalla (no se ven en ninguna vista)
 */
export function compilePlans(diagram) {
  const g = graphOf(diagram);
  const used = new Set();
  const plans = screenOrder(g).map((screen) => {
    const parsed = parseDescription(screen.data?.description);
    const fields = parsed.fields.map((f, i) => ({ ...f, owner: screen.id, index: i }));
    const notes = parsed.notes;
    const acc = newAcc();
    walk(g, screen.id, acc, new Set([screen.id]), used);
    const openedBy = g.ins(screen.id).map((e) => g.byId.get(e.source)).filter((n) => n?.type === T.trigger).map(label);
    return {
      screenId: screen.id, title: label(screen), subtitle: txt(screen.data?.subtitle), viewFrame: screen.data?.viewFrame || null,
      template: templateOf(screen, fields), fields, notes, openedBy, backTo: [], ...acc,
    };
  });
  // "Volver a": pantallas que navegan hacia esta
  const byScreen = new Map(plans.map((p) => [p.screenId, p]));
  for (const p of plans) {
    for (const nav of navsOf(p)) {
      const target = byScreen.get(nav.targetId);
      if (target && target.screenId !== p.screenId && !target.backTo.some((b) => b.targetId === p.screenId)) {
        target.backTo.push({ targetId: p.screenId, target: p.title });
      }
    }
  }
  const unassigned = g.nodes.filter((n) => n.type !== T.screen && n.type !== T.tool && !used.has(n.id) && !(n.type === T.trigger && g.outs(n.id).some((e) => g.byId.get(e.target)?.type === T.screen)));
  return { plans, unassigned: unassigned.map((n) => ({ id: n.id, label: label(n), type: n.type })) };
}

// ───────────────────────── etapa 2: plan → componentes

const btn = (text, type = "default", icon = "", spec = null) => {
  const b = el("Button", { text, type, icon, danger: false, block: false });
  return spec ? bindTo(b, "text", spec) : b;
};
const labelOf = (id, extra = {}) => ({ target: "node", id, field: "label", ...extra });
const navText = (base, navs) => (navs.length ? `${base} → ${navs[0].target}` : base);
const bar = (buttons) => el("Space", { direction: "horizontal", size: "middle", wrap: true }, buttons);

function commandButtons(commands, { primaryFirst = true } = {}) {
  return commands.flatMap((c, i) => [
    btn(navText(c.text, c.navs), primaryFirst && i === 0 ? "primary" : "default", c.navs.length ? "" : "SaveOutlined", c.id ? labelOf(c.id, { arrow: true }) : null),
    ...c.navs.slice(1).map((n) => btn(`${n.branch ? `${n.branch}: ` : ""}${c.text} → ${n.target}`)),
  ]);
}

const navButtons = (navs) => navs.map((n) => (n.branch ? btn(`${n.branch} → ${n.target}`) : btn(`Ir a ${n.target}`, "default", "", labelOf(n.targetId, { prefix: "Ir a " }))));

function renderBody(blocks) {
  return blocks.flatMap((b) => {
    if (b.k === "alert") {
      return [bindTo(el("Alert", { type: "warning", message: b.title, description: b.after ? `Cuando: ${b.after}${b.text ? ` · ${b.text}` : ""}` : b.text, showIcon: true }), "message", labelOf(b.id))];
    }
    if (b.k === "form") {
      const footer = [btn(navText(b.submit.text, b.submit.navs), "primary", b.submit.navs.length ? "" : "SaveOutlined", labelOf(b.id, { arrow: true })), ...navButtons(b.submit.navs.slice(1)), ...commandButtons(b.commands, { primaryFirst: false })];
      return [bindTo(el("Card", { title: b.title, size: "default", bordered: true }, [
        ...(b.notes.length ? [el("Text", { text: b.notes.join(" "), type: "secondary", strong: false })] : []),
        el("Form", { layout: "vertical" }, [...fieldsGrid(b.fields), el("Divider", { text: "", orientation: "left" }), bar(footer)]),
      ]), "title", labelOf(b.id))];
    }
    if (b.k === "decision") {
      const panes = b.branches.map((br) => {
        const content = renderBody(br.body);
        const buttons = [...commandButtons(br.commands), ...navButtons(br.navs.map((n) => ({ ...n, branch: "" })))];
        const kids = [...content, ...(buttons.length ? [bar(buttons)] : [])];
        const pane = el("TabPane", { label: br.label });
        // Rama true/false → etiqueta de salida de la decisión; otra → texto de la conexión
        bindTo(pane, "label", br.port === "true" ? labelOf(b.id, { field: "trueLabel" }) : br.port === "false" ? labelOf(b.id, { field: "falseLabel" }) : { target: "edge", id: br.edgeId, field: "label" });
        pane.children = kids.length ? kids : [el("Text", { text: "Sin acciones en esta rama.", type: "secondary", strong: false })];
        return pane;
      });
      const tabs = el("Tabs", { type: "card" });
      if (panes.length) tabs.children = panes;
      return [bindTo(el("Card", { title: b.title, size: "default", bordered: true }, [
        ...(b.notes.length || b.subtitle ? [el("Alert", { type: "info", message: b.notes.join(" ") || b.subtitle, description: "", showIcon: true })] : []),
        el("Form", { layout: "vertical" }, [
          ...fieldsGrid(b.fields),
          el("Radio", { label: "Resultado", name: slugName(b.title), required: true, options: b.branches.map((br) => br.label).join(","), button: true }),
        ]),
        ...(panes.length ? [tabs] : []),
      ]), "title", labelOf(b.id))];
    }
    if (b.k === "process") {
      return [bindTo(el("Card", { title: b.title, size: "default", bordered: true }, [
        ...(b.tools.length ? [el("Descriptions", { title: "Herramientas", items: b.tools.map((tool) => `${tool.label}:${tool.detail}`).join(";"), column: 3, bordered: true })] : []),
        el("Form", { layout: "vertical" }, [
          ...fieldsGrid(b.fields),
          el("TextArea", { label: "Instrucción", name: "instruccion", required: false, placeholder: b.notes.join(" "), rows: 2 }),
          bar([btn(navText(b.submit.text, b.submit.navs), "primary", "")]),
        ]),
      ]), "title", labelOf(b.id))];
    }
    return [];
  });
}

/** Etapa 2: plan de una pantalla → árbol de componentes. */
export function renderPlan(plan) {
  if (plan.viewFrame?.tree && Array.isArray(plan.viewFrame.tree.children)) return structuredClone(plan.viewFrame.tree);
  const kids = [];
  // Sin repetir: si el subtítulo ya dice "listado", no se antepone "Listado"
  const tpl = plan.template === "blank" || plan.subtitle.toLowerCase().includes(TEMPLATE_LABEL[plan.template].toLowerCase()) ? "" : TEMPLATE_LABEL[plan.template];
  const meta = [tpl, plan.subtitle, plan.openedBy.length ? `Se abre con: ${plan.openedBy.join(", ")}` : ""].filter(Boolean).join(" · ");
  if (meta) kids.push(el("Text", { text: meta, type: "secondary", strong: false }));
  if (plan.notes.length) kids.push(el("Alert", { type: "info", message: plan.notes[0], description: plan.notes.slice(1).join(" "), showIcon: true }));

  if (plan.template === "list") {
    kids.push(el("Card", { title: "Filtros", size: "small", bordered: true }, [
      el("Row", { gutter: 16, justify: "start", align: "bottom" }, [
        el("Col", { span: 16, md: 16, xs: 24 }, [el("Input", { label: "Buscar", name: "buscar", required: false, placeholder: "Buscar..." })]),
        el("Col", { span: 8, md: 8, xs: 24 }, [el("DatePicker", { label: "Fecha", name: "fecha", required: false, range: true })]),
      ]),
    ]));
    kids.push(bindTo(el("Table", { columns: plan.fields.length ? plan.fields.map((f) => f.label).join(",") : "Código,Descripción,Estado,Fecha", rows: 5, size: "middle", pageSize: 10 }), "columns",
      plan.fields.length ? { target: "node", id: plan.screenId, field: "description", fieldsCsv: true } : null));
  } else if (plan.template === "detail") {
    kids.push(el("Descriptions", { title: "", items: (plan.fields.length ? plan.fields : [{ label: "Código" }, { label: "Estado" }, { label: "Fecha" }]).map((f) => `${f.label}:—`).join(";"), column: 3, bordered: true }));
  } else if (plan.template === "form") {
    kids.push(el("Card", { title: "Datos", size: "default", bordered: true }, [el("Form", { layout: "vertical" }, fieldsGrid(plan.fields))]));
  }

  kids.push(...renderBody(plan.body));

  const footer = [
    ...plan.backTo.map((b) => btn(`Volver a ${b.target}`, "default", "", labelOf(b.targetId, { prefix: "Volver a " }))),
    ...commandButtons(plan.commands),
    ...navButtons(plan.navs),
  ];
  if (footer.length) {
    kids.push(el("Divider", { text: "", orientation: "left" }));
    kids.push(bar(footer));
  }
  if (!plan.body.length && !footer.length && plan.template === "blank") {
    kids.push(el("Alert", { type: "info", message: "Pantalla vacía", description: "Conecte acciones, decisiones o alertas después de esta Pantalla en el diagrama para construir su contenido.", showIcon: true }));
  }

  const tree = createRoot();
  tree.props = { ...tree.props, title: plan.title, padding: 16 };
  tree.children = kids;
  bindTo(tree, "title", labelOf(plan.screenId));
  assignStableIds(tree, plan.screenId);
  return tree;
}

/**
 * Ids estables por posición: al regenerar una pantalla por un cambio de texto, los componentes
 * conservan su id (no se pierde la selección ni el foco del Inspector mientras se escribe).
 */
function assignStableIds(tree, base) {
  const walkIds = (node, path) => (node.children || []).forEach((c, i) => {
    const p = `${path}.${i}`;
    c.id = `${base}${p}`;
    walkIds(c, p);
  });
  walkIds(tree, "");
}

// ───────────────────────── sincronización inversa (Diseño → Flujo)

/** Reemplaza la etiqueta del campo N° `index` en la descripción, conservando su tipo y el resto. */
export function rewriteFieldLabel(description, index, newLabel) {
  let n = -1;
  return String(description ?? "").split(/\r?\n/).map((line) => {
    const m = line.match(FIELD_RE);
    if (!m) return line;
    n += 1;
    if (n !== index) return line;
    const clean = String(newLabel).replace(/[:\r\n]/g, " ").trim() || m[1].trim();
    return line.replace(m[1], clean);
  }).join("\n");
}

/** Texto editado → valor para el diagrama (quita prefijo "Volver a " y la parte "→ destino"). */
function cleanText(spec, value) {
  let v = String(value ?? "");
  if (spec.prefix && v.startsWith(spec.prefix)) v = v.slice(spec.prefix.length);
  if (spec.arrow && v.includes(" → ")) v = v.slice(0, v.indexOf(" → "));
  return v.replace(/[\r\n]/g, " ");
}

/**
 * Calcula el cambio del diagrama para un texto editado en Diseño.
 * @returns {{ target: "node"|"edge", id: string, data: object } | null}
 */
export function flowPatchFor(diagram, spec, value) {
  if (!spec || !diagram) return null;
  if (spec.target === "edge") {
    const edge = (diagram.edges || []).find((e) => e.id === spec.id);
    return edge ? { target: "edge", id: edge.id, data: { [spec.field]: cleanText(spec, value) } } : null;
  }
  const node = (diagram.nodes || []).find((n) => n.id === spec.id);
  if (!node) return null;
  if (spec.field === "description" && spec.fieldsCsv) {
    let desc = node.data?.description || "";
    String(value ?? "").split(",").forEach((lbl, i) => { if (lbl.trim()) desc = rewriteFieldLabel(desc, i, lbl.trim()); });
    return { target: "node", id: node.id, data: { description: desc } };
  }
  if (spec.field === "description" && Number.isInteger(spec.fieldIndex)) {
    return { target: "node", id: node.id, data: { description: rewriteFieldLabel(node.data?.description, spec.fieldIndex, cleanText(spec, value)) } };
  }
  return { target: "node", id: node.id, data: { [spec.field]: cleanText(spec, value) } };
}

/** Aplica un cambio (de flowPatchFor) a una copia del diagrama. */
export function applyFlowPatch(diagram, patch) {
  if (!diagram || !patch) return diagram;
  const key = patch.target === "edge" ? "edges" : "nodes";
  return {
    ...diagram,
    [key]: (diagram[key] || []).map((x) => (x.id === patch.id ? { ...x, data: { ...x.data, ...patch.data } } : x)),
  };
}

// ───────────────────────── sincronización con el proyecto

function isBlankManual(frame) {
  return !frame.auto && (frame.tree?.children?.length ?? 0) === 0;
}

/**
 * Aplica el diagrama al proyecto. Devuelve el MISMO objeto si no hay cambios (idempotente).
 * Frames manuales: se conservan, antes de los generados. Un frame manual vacío se quita si hay generados.
 */
export function syncFlow(project, diagram) {
  const { plans } = compilePlans(diagram);
  const existing = new Map(project.frames.filter((f) => f.auto).map((f) => [f.auto.nodeId, f]));

  const autoFrames = plans.map((plan) => {
    const sig = JSON.stringify(plan);
    const prev = existing.get(plan.screenId);
    if (prev && (prev.auto.detached || prev.auto.sig === sig)) {
      return prev.auto.orphan ? { ...prev, auto: { ...prev.auto, orphan: false } } : prev;
    }
    return {
      id: prev?.id || `${FLOW_FRAME_PREFIX}${plan.screenId}`,
      name: plan.title,
      device: prev?.device || "desktop",
      tree: renderPlan(plan),
      auto: { nodeId: plan.screenId, sig, detached: false, kind: TEMPLATE_LABEL[plan.template] },
    };
  });

  const alive = new Set(plans.map((p) => p.screenId));
  // Frames generados cuya Pantalla ya no existe: si el usuario los editó se conservan marcados; si no, se quitan.
  const orphans = project.frames
    .filter((f) => f.auto && !alive.has(f.auto.nodeId) && f.auto.detached)
    .map((f) => (f.auto.orphan ? f : { ...f, auto: { ...f.auto, orphan: true } }));
  let manual = project.frames.filter((f) => !f.auto);
  if (autoFrames.length && manual.every(isBlankManual)) manual = [];

  let frames = [...manual, ...autoFrames, ...orphans];
  if (!frames.length) {
    // Se borraron todas las Pantallas: el proyecto necesita al menos un frame
    if (!project.frames.some((f) => f.auto)) return project;
    frames = [createFrame("Pantalla 1")];
  }

  const same = frames.length === project.frames.length && frames.every((f, i) => f === project.frames[i]);
  if (same) return project;
  const activeId = frames.some((f) => f.id === project.activeId) ? project.activeId : frames[0].id;
  return { ...project, frames, activeId };
}

/** Resumen para la interfaz. */
export function flowStats(project) {
  const auto = project.frames.filter((f) => f.auto);
  return {
    total: auto.length,
    linked: auto.filter((f) => !f.auto.detached).length,
    detached: auto.filter((f) => f.auto.detached && !f.auto.orphan).length,
    orphans: auto.filter((f) => f.auto.orphan).length,
  };
}

