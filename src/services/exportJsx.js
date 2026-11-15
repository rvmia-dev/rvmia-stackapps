// SERVICIO › Genera un componente React + antd 5 listo para pegar en RVMIA-frontend.
import { paddingJsx, paddingOf, parseList, parsePairs } from "../model/catalog.js";
import { slug } from "./files.js";

const q = (v) => JSON.stringify(String(v ?? ""));
const pad = (n) => "  ".repeat(n);

function attrs(obj) {
  return Object.entries(obj)
    .filter(([, v]) => v !== undefined && v !== null && v !== "" && v !== false)
    .map(([k, v]) => {
      if (v === true) return k;
      if (typeof v === "string") return `${k}=${q(v)}`;
      if (typeof v === "object" && v.__raw) return `${k}={${v.__raw}}`;
      return `${k}={${JSON.stringify(v)}}`;
    })
    .join(" ");
}
const raw = (code) => ({ __raw: code });

function componentName(title) {
  const base = slug(title).split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join("");
  return /^[A-Z]/.test(base) ? base : `Vista${base}`;
}

export function toJsx(tree) {
  const antd = new Set();
  const icons = new Set();
  const hooks = { modal: false };
  const consts = [];
  let tableCount = 0;

  const tag = (name, a, children, level) => {
    const at = a ? ` ${a}` : "";
    if (!children || !children.length) return `${pad(level)}<${name}${at} />`;
    return `${pad(level)}<${name}${at}>\n${children.join("\n")}\n${pad(level)}</${name}>`;
  };
  const fieldWrap = (p, inner, level, extra = {}) => {
    if (!p.label && !p.name) return inner(level);
    antd.add("Form");
    const rules = p.required ? raw(`[{ required: true, message: ${q(`${p.label || p.name} es obligatorio`)} }]`) : undefined;
    return tag("Form.Item", attrs({ label: p.label, name: p.name, rules, ...extra }), [inner(level + 1)], level);
  };

  function gen(node, level) {
    const p = node.props || {};
    const kids = () => node.children.map((c) => gen(c, level + 1));
    const pd = paddingOf(p);
    const padStyle = pd != null ? raw(`{ padding: ${paddingJsx(pd)} }`) : undefined;
    switch (node.type) {
      case "Row": antd.add("Row"); return tag("Row", attrs({ gutter: Number(p.gutter) || 0, justify: p.justify, align: p.align }), kids(), level);
      case "Col": antd.add("Col"); return tag("Col", attrs({ xs: Number(p.xs) || 24, md: Number(p.md) || Number(p.span) || 24, lg: Number(p.span) || 24, style: padStyle }), kids(), level);
      case "Card": antd.add("Card"); return tag("Card", attrs({ title: p.title, size: p.size === "small" ? "small" : undefined, bordered: p.bordered ? undefined : raw("false"), style: raw("{ marginBottom: 16 }"), styles: pd != null ? raw(`{ body: { padding: ${paddingJsx(pd)} } }`) : undefined }), kids(), level);
      case "Tabs": {
        antd.add("Tabs");
        const items = node.children.map((pane, i) => {
          const inner = pane.children.map((c) => gen(c, level + 4));
          const pp = paddingOf(pane.props);
          const open = pp != null ? `<div style={{ padding: ${paddingJsx(pp)} }}>` : "<>";
          const close = pp != null ? "</div>" : "</>";
          const body = inner.length ? `(\n${pad(level + 3)}${open}\n${inner.join("\n")}\n${pad(level + 3)}${close}\n${pad(level + 2)})` : "null";
          return `${pad(level + 1)}{\n${pad(level + 2)}key: ${q(String(i + 1))},\n${pad(level + 2)}label: ${q(pane.props?.label)},\n${pad(level + 2)}children: ${body},\n${pad(level + 1)}}`;
        });
        return `${pad(level)}<Tabs${p.type === "card" ? ' type="card"' : ""}\n${pad(level + 1)}items={[\n${items.join(",\n")}\n${pad(level + 1)}]}\n${pad(level)}/>`;
      }
      case "TabPane": return kids().join("\n");
      case "Space": antd.add("Space"); return tag("Space", attrs({ direction: p.direction === "vertical" ? "vertical" : undefined, size: p.size, wrap: !!p.wrap, style: padStyle }), kids(), level);
      case "Divider": antd.add("Divider"); return p.text ? `${pad(level)}<Divider orientation=${q(p.orientation)}>${p.text}</Divider>` : `${pad(level)}<Divider />`;
      case "Modal": {
        antd.add("Modal"); antd.add("Button"); hooks.modal = true;
        return [
          `${pad(level)}<Button onClick={() => setModalOpen(true)}>${p.title}</Button>`,
          tag("Modal", attrs({ title: p.title, open: raw("modalOpen"), okText: p.okText, cancelText: p.cancelText, width: Number(p.width) || 640, onOk: raw("() => setModalOpen(false)"), onCancel: raw("() => setModalOpen(false)"), styles: pd != null ? raw(`{ body: { padding: ${paddingJsx(pd)} } }`) : undefined }), kids(), level),
        ].join("\n");
      }
      case "Form": antd.add("Form"); return tag("Form", attrs({ form: raw("form"), layout: p.layout, onFinish: raw("handleFinish"), style: padStyle }), kids(), level);
      case "Input": antd.add("Input"); return fieldWrap(p, (l) => `${pad(l)}<Input ${attrs({ placeholder: p.placeholder })} />`, level);
      case "TextArea": antd.add("Input"); return fieldWrap(p, (l) => `${pad(l)}<Input.TextArea ${attrs({ rows: Number(p.rows) || 3, placeholder: p.placeholder })} />`, level);
      case "InputNumber": antd.add("InputNumber"); return fieldWrap(p, (l) => `${pad(l)}<InputNumber ${attrs({ min: p.min === "" ? undefined : Number(p.min), max: p.max === "" ? undefined : Number(p.max), style: raw("{ width: \"100%\" }") })} />`, level);
      case "Select": {
        antd.add("Select");
        const opts = parseList(p.options).map((o) => `{ label: ${q(o)}, value: ${q(o)} }`).join(", ");
        return fieldWrap(p, (l) => `${pad(l)}<Select ${attrs({ mode: p.mode || undefined, placeholder: p.placeholder, allowClear: true, options: raw(`[${opts}]`) })} />`, level);
      }
      case "DatePicker": antd.add("DatePicker"); return fieldWrap(p, (l) => `${pad(l)}<DatePicker${p.range ? ".RangePicker" : ""} style={{ width: "100%" }} format="DD/MM/YYYY" />`, level);
      case "Checkbox": antd.add("Checkbox"); antd.add("Form"); return tag("Form.Item", attrs({ name: p.name, valuePropName: "checked" }), [`${pad(level + 1)}<Checkbox>${p.text}</Checkbox>`], level);
      case "Switch": antd.add("Switch"); return fieldWrap(p, (l) => `${pad(l)}<Switch />`, level, { valuePropName: "checked" });
      case "Radio": {
        antd.add("Radio");
        const opts = parseList(p.options).map((o) => `{ label: ${q(o)}, value: ${q(o)} }`).join(", ");
        return fieldWrap(p, (l) => `${pad(l)}<Radio.Group ${attrs({ options: raw(`[${opts}]`), optionType: p.button ? "button" : undefined })} />`, level);
      }
      case "Table": {
        antd.add("Table");
        tableCount += 1;
        const cols = parseList(p.columns);
        const name = `columns${tableCount}`;
        consts.push(`const ${name} = [\n${cols.map((c, i) => `  { title: ${q(c)}, dataIndex: ${q(`col${i}`)}, key: ${q(`col${i}`)} },`).join("\n")}\n];`);
        return `${pad(level)}<Table ${attrs({ rowKey: "id", columns: raw(name), dataSource: raw("[] /* TODO: datos desde la API */"), size: p.size, pagination: raw(`{ pageSize: ${Number(p.pageSize) || 10} }`), scroll: raw("{ x: true }") })} />`;
      }
      case "Descriptions": {
        antd.add("Descriptions");
        const items = parsePairs(p.items).map((it, i) => `{ key: ${q(String(i))}, label: ${q(it.label)}, children: ${q(it.value)} }`).join(", ");
        return `${pad(level)}<Descriptions ${attrs({ title: p.title, bordered: !!p.bordered, column: raw(`{ xs: 1, md: 2, lg: ${Number(p.column) || 3} }`), items: raw(`[${items}]`) })} />`;
      }
      case "Statistic": antd.add("Statistic"); return `${pad(level)}<Statistic ${attrs({ title: p.title, value: p.value, prefix: p.prefix, suffix: p.suffix })} />`;
      case "Tag": antd.add("Tag"); return `${pad(level)}<Tag${p.color && p.color !== "default" ? ` color=${q(p.color)}` : ""}>${p.text}</Tag>`;
      case "Alert": antd.add("Alert"); return `${pad(level)}<Alert ${attrs({ type: p.type, message: p.message, description: p.description, showIcon: !!p.showIcon, style: raw("{ marginBottom: 16 }") })} />`;
      case "Title": antd.add("Typography"); return `${pad(level)}<Typography.Title level={${Number(p.level) || 4}}>${p.text}</Typography.Title>`;
      case "Text": antd.add("Typography"); return `${pad(level)}<Typography.Paragraph>\n${pad(level + 1)}<Typography.Text ${attrs({ type: p.type || undefined, strong: !!p.strong })}>${p.text}</Typography.Text>\n${pad(level)}</Typography.Paragraph>`;
      case "Button": {
        antd.add("Button");
        if (p.icon) icons.add(p.icon);
        return `${pad(level)}<Button ${attrs({ type: p.type, danger: !!p.danger, block: !!p.block, icon: p.icon ? raw(`<${p.icon} />`) : undefined, htmlType: p.type === "primary" ? "submit" : undefined })}>${p.text}</Button>`;
      }
      default: return `${pad(level)}{/* ${node.type} */}`;
    }
  }

  const hasFormNode = JSON.stringify(tree).includes('"type":"Form"');
  let body = tree.children.map((c) => gen(c, hasFormNode ? 3 : 4)).join("\n");
  // Campos sueltos sin Form: se envuelve todo en un Form vertical para que form/onFinish funcionen
  const wrapForm = !hasFormNode && antd.has("Form");
  if (wrapForm) body = `${pad(3)}<Form form={form} layout="vertical" onFinish={handleFinish}>\n${body}\n${pad(3)}</Form>`;
  else if (!hasFormNode) body = tree.children.map((c) => gen(c, 3)).join("\n");
  const name = componentName(tree.props?.title);
  const usesForm = antd.has("Form");
  antd.add("message");
  antd.add("Typography");

  return `// Generado por el Diseñador de vistas RVMIA — ${new Date().toLocaleString("es-CO")}
// Revise los TODO (datos de la API) antes de integrar en RVMIA-frontend.
import React${hooks.modal ? ", { useState }" : ""} from "react";
import { ${[...antd].sort().join(", ")} } from "antd";
${icons.size ? `import { ${[...icons].sort().join(", ")} } from "@ant-design/icons";\n` : ""}
${consts.join("\n\n")}${consts.length ? "\n\n" : ""}export default function ${name}() {
${usesForm ? "  const [form] = Form.useForm();\n" : ""}${hooks.modal ? "  const [modalOpen, setModalOpen] = useState(false);\n" : ""}${usesForm ? `
  const handleFinish = async (values) => {
    try {
      // TODO: enviar values a la API
      console.log("[${name.toUpperCase()} › GUARDAR]", values);
      message.success("Guardado correctamente");
    } catch (error) {
      console.error("[${name.toUpperCase()} › GUARDAR]", error);
      message.error("No se pudo guardar. Intente de nuevo.");
    }
  };
` : ""}
  return (
    <div style={{ padding: ${paddingJsx(paddingOf(tree.props) ?? 16)} }}>
      <Typography.Title level={3}>${tree.props?.title || "Vista"}</Typography.Title>
${body}
    </div>
  );
}
`;
}

