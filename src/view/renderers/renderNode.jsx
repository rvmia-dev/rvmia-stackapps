// VISTA › Traduce cada nodo del modelo a componentes antd reales.
// Se usa en dos modos:  "edit" (lienzo, con marcos seleccionables)  y  "export" (HTML estático).
import React from "react";
import {
  Row, Col, Card, Tabs, Space, Divider, Form, Input, InputNumber, Select, DatePicker, Checkbox, Switch, Radio,
  Table, Descriptions, Statistic, Tag, Alert, Typography, Button, Empty,
} from "antd";
import { COMPONENT_ICONS } from "../components/iconRegistry.js";
import { paddingOf, parseList, parsePairs } from "../../model/catalog.js";

const asNumber = (v, d) => (v === "" || v == null || Number.isNaN(Number(v)) ? d : Number(v));

/** Ancho de columna según el dispositivo simulado en el lienzo (en export se usan breakpoints reales). */
function colSpan(p, device) {
  const lg = asNumber(p.span, 24);
  if (device === "mobile") return asNumber(p.xs, 24);
  if (device === "tablet") return asNumber(p.md, lg);
  return lg;
}

function FieldItem({ p, children, valuePropName }) {
  if (!p.label && !p.name) return children;
  return (
    <Form.Item label={p.label || undefined} required={!!p.required} valuePropName={valuePropName} style={{ marginBottom: 16 }}>
      {children}
    </Form.Item>
  );
}

function ModalMock({ p, pad, children }) {
  return (
    <div className="vd-modal-mock" style={{ width: asNumber(p.width, 640) }}>
      <div className="vd-modal-mock__head">{p.title}</div>
      <div className="vd-modal-mock__body" style={pad != null ? { padding: pad } : undefined}>{children}</div>
      <div className="vd-modal-mock__foot">
        <Button>{p.cancelText || "Cancelar"}</Button>
        <Button type="primary">{p.okText || "Aceptar"}</Button>
      </div>
    </div>
  );
}

/**
 * @param node  nodo del modelo
 * @param ctx   { mode, device, wrap(node, element), empty(node) }
 */
export function renderNode(node, ctx) {
  const p = node.props || {};
  const wrap = ctx.wrap || ((_, el) => el);
  const kids = () => {
    const list = (node.children || []).map((c) => renderNode(c, ctx));
    if (!list.length && ctx.empty) return [ctx.empty(node)];
    return list;
  };
  const isExport = ctx.mode === "export";
  const pad = paddingOf(p);

  switch (node.type) {
    case "Page":
      return (
        <div key={node.id} className="vd-page-root" style={{ padding: pad ?? 16 }}>
          <Typography.Title level={3}>{p.title}</Typography.Title>
          {/* Formulario vertical por defecto, igual que el JSX exportado; un Form interno lo reemplaza */}
          <Form layout="vertical" component="div">{kids()}</Form>
        </div>
      );

    case "Row":
      return wrap(node,
        <Row key={node.id} gutter={[asNumber(p.gutter, 0), asNumber(p.gutter, 0)]} justify={p.justify} align={p.align} style={{ marginBottom: 8 }}>
          {kids()}
        </Row>);

    case "Col": {
      // El marco va DENTRO de la columna para no romper el flex del Row.
      const colProps = isExport
        ? { xs: asNumber(p.xs, 24), md: asNumber(p.md, asNumber(p.span, 24)), lg: asNumber(p.span, 24) }
        : { span: colSpan(p, ctx.device) };
      return <Col key={node.id} {...colProps}>{wrap(node, <div className="vd-col-body" style={pad != null ? { padding: pad } : undefined}>{kids()}</div>)}</Col>;
    }

    case "Card":
      return wrap(node,
        <Card key={node.id} title={p.title || undefined} size={p.size === "small" ? "small" : "default"} bordered={!!p.bordered} style={{ marginBottom: 16 }}
          styles={pad != null ? { body: { padding: pad } } : undefined}>
          {kids()}
        </Card>);

    case "Tabs": {
      const items = (node.children || []).map((pane, i) => ({
        key: pane.id || String(i),
        label: pane.props?.label || `Pestaña ${i + 1}`,
        children: wrap(pane, <div className="vd-tab-body" style={paddingOf(pane.props) != null ? { padding: paddingOf(pane.props) } : undefined}>{renderTabPaneChildren(pane, ctx)}</div>),
      }));
      return wrap(node, <Tabs key={node.id} type={p.type === "card" ? "card" : "line"} items={items} style={{ marginBottom: 16 }} />);
    }

    case "TabPane": // solo se renderiza vía Tabs
      return null;

    case "Space":
      return wrap(node,
        <Space key={node.id} direction={p.direction === "vertical" ? "vertical" : "horizontal"} size={p.size || "middle"} wrap={!!p.wrap}
          style={{ display: "flex", marginBottom: 16, ...(pad != null ? { padding: pad } : {}), ...(p.direction === "vertical" ? { width: "100%" } : {}) }}>
          {kids()}
        </Space>);

    case "Divider":
      return wrap(node, p.text ? <Divider key={node.id} orientation={p.orientation}>{p.text}</Divider> : <Divider key={node.id} />);

    case "Modal":
      return wrap(node, <ModalMock key={node.id} p={p} pad={pad}>{kids()}</ModalMock>);

    case "Form":
      return wrap(node, <Form key={node.id} layout={p.layout || "vertical"} component="div" style={pad != null ? { padding: pad } : undefined}>{kids()}</Form>);

    case "Input":
      return wrap(node, <FieldItem key={node.id} p={p}><Input placeholder={p.placeholder} /></FieldItem>);

    case "TextArea":
      return wrap(node, <FieldItem key={node.id} p={p}><Input.TextArea rows={asNumber(p.rows, 3)} placeholder={p.placeholder} /></FieldItem>);

    case "InputNumber":
      return wrap(node, <FieldItem key={node.id} p={p}><InputNumber min={asNumber(p.min, undefined)} max={asNumber(p.max, undefined)} style={{ width: "100%" }} /></FieldItem>);

    case "Select":
      return wrap(node,
        <FieldItem key={node.id} p={p}>
          <Select mode={p.mode || undefined} placeholder={p.placeholder} options={parseList(p.options).map((o) => ({ label: o, value: o }))} style={{ width: "100%" }} />
        </FieldItem>);

    case "DatePicker":
      return wrap(node,
        <FieldItem key={node.id} p={p}>
          {p.range ? <DatePicker.RangePicker style={{ width: "100%" }} format="DD/MM/YYYY" /> : <DatePicker style={{ width: "100%" }} format="DD/MM/YYYY" />}
        </FieldItem>);

    case "Checkbox":
      return wrap(node, <div key={node.id} style={{ marginBottom: 16 }}><Checkbox>{p.text}</Checkbox></div>);

    case "Switch":
      return wrap(node, <FieldItem key={node.id} p={p} valuePropName="checked"><Switch /></FieldItem>);

    case "Radio":
      return wrap(node,
        <FieldItem key={node.id} p={p}>
          <Radio.Group options={parseList(p.options).map((o) => ({ label: o, value: o }))} optionType={p.button ? "button" : "default"} />
        </FieldItem>);

    case "Table": {
      const cols = parseList(p.columns);
      const columns = cols.map((c, i) => ({ title: c, dataIndex: `col${i}`, key: `col${i}` }));
      const rows = Array.from({ length: Math.min(asNumber(p.rows, 3), 50) }, (_, r) =>
        cols.reduce((acc, c, i) => ({ ...acc, [`col${i}`]: `${c} ${r + 1}` }), { id: r }));
      return wrap(node,
        <Table key={node.id} rowKey="id" columns={columns} dataSource={rows} size={p.size || "middle"}
          pagination={{ pageSize: asNumber(p.pageSize, 10), hideOnSinglePage: true }} scroll={{ x: true }} style={{ marginBottom: 16 }} />);
    }

    case "Descriptions":
      return wrap(node,
        <Descriptions key={node.id} title={p.title || undefined} bordered={!!p.bordered} style={{ marginBottom: 16 }}
          column={isExport ? { xs: 1, md: 2, lg: asNumber(p.column, 3) } : ctx.device === "mobile" ? 1 : ctx.device === "tablet" ? Math.min(2, asNumber(p.column, 3)) : asNumber(p.column, 3)}
          items={parsePairs(p.items).map((it, i) => ({ key: String(i), label: it.label, children: it.value }))} />);

    case "Statistic":
      return wrap(node, <Statistic key={node.id} title={p.title} value={p.value} prefix={p.prefix || undefined} suffix={p.suffix || undefined} style={{ marginBottom: 16 }} />);

    case "Tag":
      return wrap(node, <Tag key={node.id} color={p.color === "default" ? undefined : p.color}>{p.text}</Tag>);

    case "Alert":
      return wrap(node, <Alert key={node.id} type={p.type || "info"} message={p.message} description={p.description || undefined} showIcon={!!p.showIcon} style={{ marginBottom: 16 }} />);

    case "Title":
      return wrap(node, <Typography.Title key={node.id} level={asNumber(p.level, 4)}>{p.text}</Typography.Title>);

    case "Text":
      return wrap(node,
        <Typography.Paragraph key={node.id}>
          <Typography.Text type={p.type || undefined} strong={!!p.strong}>{p.text}</Typography.Text>
        </Typography.Paragraph>);

    case "Button": {
      const Icon = p.icon && COMPONENT_ICONS[p.icon];
      return wrap(node,
        <Button key={node.id} type={p.type || "default"} danger={!!p.danger} block={!!p.block} icon={Icon ? <Icon /> : undefined}>{p.text}</Button>);
    }

    default:
      return wrap(node, <Empty key={node.id} description={`Componente no soportado: ${node.type}`} />);
  }
}

function renderTabPaneChildren(pane, ctx) {
  const list = (pane.children || []).map((c) => renderNode(c, ctx));
  if (!list.length && ctx.empty) return [ctx.empty(pane)];
  return list;
}

export function renderTree(tree, ctx) {
  return renderNode(tree, ctx);
}

