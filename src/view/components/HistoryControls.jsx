// VISTA › Deshacer / Rehacer: botones con texto, contador y lista del historial para volver varios pasos.
import React from "react";
import { Badge, Button, Dropdown, Space, Tooltip } from "antd";
import { DownOutlined, HistoryOutlined, RedoOutlined, UndoOutlined } from "@ant-design/icons";
import { useEditor } from "../../controller/EditorContext.jsx";

const isMac = typeof navigator !== "undefined" && /Mac/i.test(navigator.platform || "");
const MOD = isMac ? "⌘" : "Ctrl";

export default function HistoryControls({ compact }) {
  const { state, actions } = useEditor();
  const undoLabel = state.pastLabels[state.pastLabels.length - 1];
  const redoLabel = state.futureLabels[0];

  // Últimos 15 pasos, del más reciente al más antiguo
  const recent = state.pastLabels.slice(-15).reverse();
  const historyItems = recent.length
    ? [
        { key: "h", type: "group", label: "Volver hasta antes de…", children: recent.map((label, i) => ({ key: String(i + 1), label: `${i + 1}. ${label}` })) },
      ]
    : [{ key: "empty", label: "Sin cambios todavía", disabled: true }];

  return (
    <Space.Compact className="vd-history">
      <Tooltip title={undoLabel ? <>Deshacer: <b>{undoLabel}</b> <span className="vd-kbd">{MOD}+Z</span></> : "Nada para deshacer"}>
        <Button icon={<UndoOutlined />} disabled={!state.past.length} onClick={actions.undo} aria-label="Deshacer">
          {!compact && "Deshacer"}
        </Button>
      </Tooltip>
      <Dropdown
        trigger={["click"]}
        menu={{ items: historyItems, onClick: ({ key }) => Number(key) && actions.jumpUndo(Number(key)) }}
        disabled={!state.past.length}
      >
        <Tooltip title="Historial de cambios">
          <Button disabled={!state.past.length} aria-label="Historial" className="vd-history__list">
            <Badge count={state.past.length} size="small" overflowCount={99} offset={[6, -4]} color="#8c8c8c">
              <HistoryOutlined />
            </Badge>
            <DownOutlined style={{ fontSize: 9, marginLeft: 6 }} />
          </Button>
        </Tooltip>
      </Dropdown>
      <Tooltip title={redoLabel ? <>Rehacer: <b>{redoLabel}</b> <span className="vd-kbd">{MOD}+Y</span></> : "Nada para rehacer"}>
        <Button disabled={!state.future.length} onClick={actions.redo} aria-label="Rehacer">
          {!compact && "Rehacer"} <RedoOutlined />
        </Button>
      </Tooltip>
    </Space.Compact>
  );
}
