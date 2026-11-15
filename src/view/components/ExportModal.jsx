// VISTA › Exportar: JSX antd (por frame), HTML estático (un frame o todos) y JSON (proyecto completo).
import React, { useEffect, useMemo, useState } from "react";
import { App, Button, Modal, Segmented, Select, Space, Typography } from "antd";
import { CopyOutlined, DownloadOutlined } from "@ant-design/icons";
import { useEditor } from "../../controller/EditorContext.jsx";
import { toJson } from "../../services/exportJson.js";
import { toJsx } from "../../services/exportJsx.js";
import { toHtml } from "../../services/exportHtml.jsx";
import { downloadText, slug } from "../../services/files.js";

const FORMATS = {
  jsx: { label: "JSX antd", ext: "jsx", mime: "text/javascript" },
  html: { label: "HTML estático", ext: "html", mime: "text/html" },
  json: { label: "JSON (proyecto)", ext: "json", mime: "application/json" },
};
const ALL = "__todos__";

export default function ExportModal({ open, onClose }) {
  const { state } = useEditor();
  const { project } = state;
  const { message } = App.useApp();
  const [fmt, setFmt] = useState("jsx");
  const [frameId, setFrameId] = useState(project.activeId);

  // Al abrir, se propone el frame activo
  useEffect(() => { if (open) setFrameId(project.activeId); }, [open, project.activeId]);
  // JSX no admite "todos": vuelve al frame activo
  useEffect(() => { if (fmt === "jsx" && frameId === ALL) setFrameId(project.activeId); }, [fmt, frameId, project.activeId]);

  // Si el frame elegido ya no existe (p. ej. lo quitó el diagrama), se usa el activo
  const frame = project.frames.find((f) => f.id === frameId) || project.frames.find((f) => f.id === project.activeId) || project.frames[0];

  const output = useMemo(() => {
    if (!open) return { text: "" };
    try {
      if (fmt === "json") return { text: toJson(project), name: project.name };
      if (fmt === "html") {
        if (frameId === ALL) return { text: toHtml(project.frames, project.name, project), name: project.name };
        return { text: toHtml([frame], frame.name, { ...project, activeId: frame.id, frames: [frame] }), name: frame.name };
      }
      return { text: toJsx(frame.tree), name: frame.name };
    } catch (err) {
      console.error(`[EXPORTAR › ${fmt.toUpperCase()}]`, err);
      return { text: "", error: err.message };
    }
  }, [open, fmt, frameId, frame, project]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(output.text);
      message.success("Copiado al portapapeles");
    } catch (err) {
      console.error("[EXPORTAR › COPIAR]", err);
      message.error("El navegador no permitió copiar. Use Descargar.");
    }
  };

  const download = () => {
    try {
      downloadText(`${slug(output.name)}.${FORMATS[fmt].ext}`, output.text, FORMATS[fmt].mime);
    } catch (err) {
      console.error("[EXPORTAR › DESCARGAR]", err);
      message.error("No se pudo descargar el archivo.");
    }
  };

  const frameOptions = [
    ...(fmt === "html" && project.frames.length > 1 ? [{ value: ALL, label: `Todos los frames (${project.frames.length})` }] : []),
    ...project.frames.map((f) => ({ value: f.id, label: f.name })),
  ];

  return (
    <Modal open={open} onCancel={onClose} title="Exportar" width={960} footer={null} destroyOnClose>
      <Space wrap style={{ marginBottom: 12, width: "100%", justifyContent: "space-between" }}>
        <Space wrap>
          <Segmented value={fmt} onChange={setFmt} options={Object.entries(FORMATS).map(([value, f]) => ({ value, label: f.label }))} />
          {fmt !== "json" ? (
            <Select value={frameId} onChange={setFrameId} options={frameOptions} style={{ minWidth: 200 }} />
          ) : (
            <Typography.Text type="secondary">Incluye los {project.frames.length} frames</Typography.Text>
          )}
        </Space>
        <Space>
          <Button icon={<CopyOutlined />} onClick={copy} disabled={!output.text}>Copiar</Button>
          <Button type="primary" icon={<DownloadOutlined />} onClick={download} disabled={!output.text}>Descargar</Button>
        </Space>
      </Space>
      {output.error && <div style={{ color: "#ff4d4f", marginBottom: 8 }}>No se pudo generar: {output.error}</div>}
      {fmt === "html" && output.text ? (
        <iframe title="Vista previa" className="vd-export-preview" srcDoc={output.text} />
      ) : (
        <pre className="vd-code">{output.text}</pre>
      )}
    </Modal>
  );
}
