// VISTA › Paleta de componentes. Arrastrar al lienzo, o tocar para agregar al contenedor seleccionado.
import React, { useMemo, useState } from "react";
import { Collapse, Input } from "antd";
import { COMPONENT_ICONS } from "./iconRegistry.js";
import { CATEGORIES, typesByCategory } from "../../model/catalog.js";
import { endDrag, startDragNew } from "../../controller/dnd.js";
import { useEditor } from "../../controller/EditorContext.jsx";

export default function Palette({ onPicked }) {
  const { state, actions } = useEditor();
  const [filter, setFilter] = useState("");

  const groups = useMemo(() => CATEGORIES.map((cat) => ({
    ...cat,
    items: typesByCategory(cat.key).filter((it) => it.label.toLowerCase().includes(filter.toLowerCase()) && !it.parents),
  })).filter((g) => g.items.length), [filter]);

  return (
    <div className="vd-palette">
      <Input.Search placeholder="Buscar componente" allowClear onChange={(e) => setFilter(e.target.value)} style={{ marginBottom: 8 }} />
      <Collapse
        className="vd-palette__categories"
        size="small"
        bordered={false}
        activeKey={filter ? groups.map((g) => g.key) : undefined}
        items={groups.map((g) => ({
          key: g.key,
          label: g.label,
          children: (
            <div className="vd-palette__grid">
              {g.items.map((it) => {
                const Icon = COMPONENT_ICONS[it.icon] || COMPONENT_ICONS.AppstoreOutlined;
                return (
                  <div
                    key={it.type}
                    className="vd-palette__item"
                    draggable
                    onDragStart={(e) => startDragNew(e, it.type)}
                    onDragEnd={endDrag}
                    onClick={() => { actions.addToSelection(it.type, state.tree, state.selectedId); onPicked?.(); }}
                    title="Arrastre al lienzo o haga clic para agregar al contenedor seleccionado"
                  >
                    <Icon />
                    <span>{it.label}</span>
                  </div>
                );
              })}
            </div>
          ),
        }))}
      />
    </div>
  );
}

