// VISTA › Inspector: formulario de propiedades generado desde el esquema del catálogo.
import React from "react";
import { Button, Empty, Form, Input, InputNumber, Select, Space, Switch, Typography } from "antd";
import { CopyOutlined, DeleteOutlined } from "@ant-design/icons";
import { useEditor } from "../../controller/EditorContext.jsx";
import { CATALOG } from "../../model/catalog.js";
import { findNode } from "../../model/tree.js";
import PaddingField from "./PaddingField.jsx";

function PropField({ def, value, onChange }) {
  switch (def.type) {
    case "number":
      if (def.name === "padding") return <PaddingField value={value} onChange={onChange} min={def.min} max={def.max} allowEmpty={def.allowEmpty !== false} />;
      return <InputNumber value={value} min={def.min} max={def.max} style={{ width: "100%" }} onChange={(v) => onChange(v ?? "")} />;
    case "bool":
      return <Switch checked={!!value} onChange={onChange} />;
    case "select":
      return <Select value={value} options={def.options} onChange={onChange} style={{ width: "100%" }} />;
    default:
      return <Input value={value ?? ""} onChange={(e) => onChange(e.target.value)} />;
  }
}

export default function Inspector() {
  const { state, actions } = useEditor();
  const node = findNode(state.tree, state.selectedId);
  if (!node) return <Empty description="Seleccione un componente" />;
  const def = CATALOG[node.type];

  return (
    <div className="vd-inspector">
      <Space style={{ width: "100%", justifyContent: "space-between", marginBottom: 8 }}>
        <Typography.Text strong>{def.label}</Typography.Text>
        {node.id !== "root" && (
          <Space size={4}>
            <Button size="small" icon={<CopyOutlined />} onClick={() => actions.duplicate(node.id)} />
            <Button size="small" danger icon={<DeleteOutlined />} onClick={() => actions.remove(node.id)} />
          </Space>
        )}
      </Space>
      <Form layout="vertical" size="small" key={node.id}>
        {def.props.map((p) => (
          <Form.Item key={p.name} label={p.label} style={{ marginBottom: 10 }}>
            <PropField def={p} value={node.props?.[p.name]} onChange={(v) => actions.update(node.id, { [p.name]: v })} />
          </Form.Item>
        ))}
      </Form>
      <Typography.Text type="secondary" style={{ fontSize: 11 }}>id: {node.id}</Typography.Text>
    </div>
  );
}
