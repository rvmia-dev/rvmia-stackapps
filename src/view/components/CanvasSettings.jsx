// VISTA › Ajustes del lienzo: tipo de cuadrícula, tamaño, intensidad, medianil y padding de la página.
import React from "react";
import { Button, Divider, InputNumber, Popover, Segmented, Select, Slider, Space, Switch, Tooltip, Typography } from "antd";
import { BorderInnerOutlined } from "@ant-design/icons";
import { GRID_TYPES, useTheme } from "../../controller/ThemeContext.jsx";
import { useEditor } from "../../controller/EditorContext.jsx";
import PaddingField from "./PaddingField.jsx";

const Row = ({ label, children }) => (
  <div className="vd-settings__row"><Typography.Text type="secondary">{label}</Typography.Text>{children}</div>
);

export default function CanvasSettings({ compact }) {
  const { canvas, setCanvas, resetCanvas, isDark } = useTheme();
  const { state, actions } = useEditor();
  const isCols = canvas.grid === "columns" || canvas.grid === "columns24";

  const content = (
    <div className="vd-settings">
      <Row label="Cuadrícula">
        <Select size="small" value={canvas.grid} options={GRID_TYPES} onChange={(grid) => setCanvas({ grid })} style={{ width: 190 }} />
      </Row>
      {!isCols && canvas.grid !== "baseline" && (
        <Row label="Tamaño de celda">
          <Segmented size="small" value={canvas.gridSize} options={[4, 8, 16, 24, 32]} onChange={(gridSize) => setCanvas({ gridSize })} />
        </Row>
      )}
      {isCols && (
        <Row label="Medianil (gutter)">
          <InputNumber size="small" min={0} max={64} value={canvas.gutter} addonAfter="px" onChange={(v) => setCanvas({ gutter: v ?? 0 })} style={{ width: 110 }} />
        </Row>
      )}
      <Row label="Intensidad">
        <Slider min={0.1} max={1} step={0.05} value={canvas.gridOpacity} onChange={(gridOpacity) => setCanvas({ gridOpacity })} style={{ width: 150 }} disabled={canvas.grid === "none"} />
      </Row>
      <Divider style={{ margin: "8px 0" }} />
      <Typography.Text type="secondary" style={{ fontSize: 12 }}>Padding de la página (frame actual)</Typography.Text>
      <div style={{ margin: "6px 0 10px" }}>
        <PaddingField size="small" value={state.tree.props?.padding ?? 16} allowEmpty={false} onChange={(v) => actions.update("root", { padding: v })} />
      </div>
      {isDark && (
        <Row label="Lienzo oscuro en modo nocturno">
          <Switch size="small" checked={canvas.frameDark} onChange={(frameDark) => setCanvas({ frameDark })} />
        </Row>
      )}
      <Typography.Text type="secondary" style={{ fontSize: 11, display: "block", marginTop: 6 }}>
        La cuadrícula es solo guía; no se exporta. El padding de la página sí se exporta.
      </Typography.Text>
      <Button size="small" type="link" onClick={resetCanvas} style={{ padding: 0 }}>Restablecer ajustes del lienzo</Button>
    </div>
  );

  return (
    <Popover content={content} title="Lienzo" trigger="click" placement="bottomRight">
      <Tooltip title="Cuadrícula y padding">
        <Button icon={<BorderInnerOutlined />} disabled={state.overview}>{compact ? "" : "Lienzo"}</Button>
      </Tooltip>
    </Popover>
  );
}
