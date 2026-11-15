// VISTA › Barra de frames (pantallas): abrir, crear, renombrar, duplicar, reordenar, eliminar y vista general.
import React, { useState } from "react";
import { Button, Dropdown, Input, Tooltip } from "antd";
import {
  PlusOutlined, AppstoreOutlined, MoreOutlined, CopyOutlined, DeleteOutlined, EditOutlined,
  ArrowLeftOutlined, ArrowRightOutlined, DesktopOutlined, TabletOutlined, MobileOutlined, ApartmentOutlined, LinkOutlined, DisconnectOutlined,
} from "@ant-design/icons";
import { useEditor } from "../../controller/EditorContext.jsx";

const DEVICE_ICON = { desktop: <DesktopOutlined />, tablet: <TabletOutlined />, mobile: <MobileOutlined /> };

export default function FramesBar() {
  const { state, actions } = useEditor();
  const { project, overview } = state;
  const [editing, setEditing] = useState(null); // id del frame en edición de nombre
  const [draft, setDraft] = useState("");

  const startRename = (f) => { setEditing(f.id); setDraft(f.name); };
  const finishRename = () => { if (editing) actions.renameFrame(editing, draft); setEditing(null); };

  return (
    <div className="vd-frames">
      <Tooltip title="Vista general de todos los frames">
        <Button size="small" type={overview ? "primary" : "default"} icon={<AppstoreOutlined />} onClick={() => actions.setOverview(!overview)}>
          Frames
        </Button>
      </Tooltip>
      <div className="vd-frames__list">
        {project.frames.map((f, i) => {
          const active = !overview && f.id === project.activeId;
          const menu = {
            items: [
              { key: "r", icon: <EditOutlined />, label: "Renombrar", onClick: () => startRename(f) },
              { key: "d", icon: <CopyOutlined />, label: "Duplicar", onClick: () => actions.duplicateFrame(f.id) },
              { key: "l", icon: <ArrowLeftOutlined />, label: "Mover a la izquierda", disabled: i === 0, onClick: () => actions.moveFrame(f.id, -1) },
              { key: "g", icon: <ArrowRightOutlined />, label: "Mover a la derecha", disabled: i === project.frames.length - 1, onClick: () => actions.moveFrame(f.id, 1) },
              ...(f.auto ? [
                { type: "divider" },
                f.auto.detached
                  ? { key: "rl", icon: <LinkOutlined />, label: "Volver a generar desde el diagrama", disabled: f.auto.orphan, onClick: () => actions.relinkFrame(f.id) }
                  : { key: "ul", icon: <DisconnectOutlined />, label: "Desvincular del diagrama", onClick: () => actions.unlinkFrame(f.id) },
              ] : []),
              { type: "divider" },
              { key: "x", icon: <DeleteOutlined />, label: "Eliminar", danger: true, disabled: project.frames.length <= 1, onClick: () => actions.deleteFrame(f.id) },
            ],
          };
          return (
            <div key={f.id} className={`vd-frames__tab ${active ? "is-active" : ""}`} onClick={() => actions.openFrame(f.id)} onDoubleClick={() => startRename(f)}>
              {DEVICE_ICON[f.device]}
              {f.auto && (
                <Tooltip title={f.auto.orphan ? "Generada del diagrama · el nodo ya no existe" : f.auto.detached ? "Generada del diagrama · editada a mano (no se sincroniza)" : "Generada del diagrama · se actualiza sola"}>
                  <ApartmentOutlined className={`vd-frames__flow ${f.auto.detached ? "is-detached" : ""} ${f.auto.orphan ? "is-orphan" : ""}`} />
                </Tooltip>
              )}
              {editing === f.id ? (
                <Input size="small" autoFocus value={draft} onChange={(e) => setDraft(e.target.value)} onBlur={finishRename}
                  onPressEnter={finishRename} onKeyDown={(e) => e.key === "Escape" && setEditing(null)} onClick={(e) => e.stopPropagation()} style={{ width: 130 }} />
              ) : (
                <span className="vd-frames__name">{f.name}</span>
              )}
              <Dropdown menu={menu} trigger={["click"]}>
                <MoreOutlined className="vd-frames__more" onClick={(e) => e.stopPropagation()} />
              </Dropdown>
            </div>
          );
        })}
      </div>
      <Tooltip title="Nuevo frame">
        <Button size="small" icon={<PlusOutlined />} onClick={actions.addFrame} />
      </Tooltip>
    </div>
  );
}
