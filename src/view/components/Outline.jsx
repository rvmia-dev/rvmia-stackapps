// VISTA › Estructura (árbol) de la vista, para seleccionar componentes anidados con facilidad.
import React, { useMemo } from "react";
import { Tree } from "antd";
import { useEditor } from "../../controller/EditorContext.jsx";
import { CATALOG } from "../../model/catalog.js";

function hint(node) {
  const p = node.props || {};
  return p.title || p.label || p.text || p.message || "";
}

function toTreeData(node) {
  const h = hint(node);
  return {
    key: node.id,
    title: `${CATALOG[node.type]?.label ?? node.type}${h ? ` · ${String(h).slice(0, 24)}` : ""}`,
    children: (node.children || []).map(toTreeData),
  };
}

export default function Outline() {
  const { state, actions } = useEditor();
  const data = useMemo(() => [toTreeData(state.tree)], [state.tree]);
  return (
    <Tree
      treeData={data}
      selectedKeys={[state.selectedId]}
      defaultExpandAll
      blockNode
      onSelect={(keys) => keys[0] && actions.select(keys[0])}
      draggable={{ icon: false, nodeDraggable: (n) => n.key !== "root" }}
      allowDrop={({ dropNode, dropPosition }) => !(dropNode.key === "root" && dropPosition !== 0)}
      onDrop={(info) => {
        const dragId = info.dragNode.key;
        const dropId = info.node.key;
        // dropToGap=false → adentro;  true → antes/después del nodo destino
        if (!info.dropToGap) return actions.move(dragId, dropId, 0);
        const pos = info.node.pos.split("-");
        const index = Number(pos[pos.length - 1]);
        const findParentId = (n, id, parent = null) => {
          if (n.id === id) return parent;
          for (const c of n.children) { const r = findParentId(c, id, n.id); if (r) return r; }
          return null;
        };
        const parentId = findParentId(state.tree, dropId);
        if (parentId) actions.move(dragId, parentId, info.dropPosition < index ? index : index + 1);
      }}
    />
  );
}
