// VISTA › Vista general: todos los frames lado a lado, en miniatura (solo lectura). Clic para abrir.
import React from "react";
import { Button, Typography } from "antd";
import { PlusOutlined } from "@ant-design/icons";
import { useEditor } from "../../controller/EditorContext.jsx";
import { FrameTheme, useTheme } from "../../controller/ThemeContext.jsx";
import { DEVICES } from "../../model/project.js";
import { renderTree } from "../renderers/renderNode.jsx";

const SCALE = 0.32;
const THUMB_HEIGHT = 900; // alto visible del frame antes de escalar

export default function Overview() {
  const { state, actions } = useEditor();
  const { project } = state;
  const { isDark, canvas } = useTheme();

  return (
    <div className="vd-overview">
      {project.frames.map((f, i) => {
        const width = DEVICES[f.device]?.width || 1280;
        return (
          <div key={f.id} className={`vd-overview__item ${f.id === project.activeId ? "is-active" : ""}`} onClick={() => actions.openFrame(f.id)}>
            <Typography.Text className="vd-overview__name" ellipsis>{i + 1}. {f.name} · {DEVICES[f.device]?.label}</Typography.Text>
            <div className="vd-overview__thumb" style={{ width: width * SCALE, height: THUMB_HEIGHT * SCALE }}>
              <div className={`vd-overview__page ${isDark && canvas.frameDark ? "is-frame-dark" : ""}`} style={{ width, transform: `scale(${SCALE})` }}>
                <FrameTheme>{renderTree(f.tree, { mode: "edit", device: f.device })}</FrameTheme>
              </div>
            </div>
          </div>
        );
      })}
      <Button className="vd-overview__add" icon={<PlusOutlined />} onClick={actions.addFrame}>Nuevo frame</Button>
    </div>
  );
}
