// VISTA › Modo Flujo: la herramienta Diagramador de flujos + panel de vistas generadas.
// La herramienta se mantiene montada aunque se esté en modo Diseño, para que las vistas se sigan
// actualizando en tiempo real mientras se dibuja el diagrama.
// VD/A04 (original → nuevo): antes un iframe a otra app (con URL configurable en "Conexión");
// ahora la herramienta es parte del proyecto (src/tools/diagramador) y se monta como componente.
import React from "react";
import { Alert, Badge, Button, Collapse, List, Space, Switch, Tag, Tooltip, Typography } from "antd";
import {
  ApiOutlined, DisconnectOutlined, EditOutlined, EyeOutlined, LinkOutlined, SyncOutlined, ThunderboltOutlined,
} from "@ant-design/icons";
import { useEditor } from "../../controller/EditorContext.jsx";
import { useFlow } from "../../controller/FlowContext.jsx";
import { compilePlans, flowStats } from "../../model/flowToViews.js";
import { DiagramadorTool } from "../../tools/diagramador/index.js";

function timeAgo(ts) {
  if (!ts) return "—";
  const s = Math.round((Date.now() - ts) / 1000);
  if (s < 5) return "hace un momento";
  if (s < 60) return `hace ${s} s`;
  return `hace ${Math.round(s / 60)} min`;
}

export function FlowFrame({ visible }) {
  const flow = useFlow();
  return (
    <section className="vd-flow__frame" aria-label="Diagramador de flujos" style={{ display: visible ? "flex" : "none" }}>
      <DiagramadorTool link={flow.link} initialDiagram={flow.initialDiagram} />
    </section>
  );
}

export default function FlowPanel({ onOpenFrame }) {
  const { state, actions } = useEditor();
  const flow = useFlow();
  const stats = flowStats(state.project);
  const autoFrames = state.project.frames.filter((f) => f.auto);
  const nodes = flow.diagram?.nodes?.length ?? 0;
  // Nodos de lógica que no cuelgan de ninguna Pantalla: no aparecen en ninguna vista
  const report = React.useMemo(() => {
    try { return flow.diagram ? compilePlans(flow.diagram) : { plans: [], unassigned: [] }; }
    catch (err) { console.error("[FLUJO › ANALIZAR]", err); return { plans: [], unassigned: [] }; }
  }, [flow.diagram]);

  return (
    <div className="vd-flow__panel">
      <Space direction="vertical" size={12} style={{ width: "100%" }}>
        <div className="vd-flow__status">
          <Badge status={flow.status.connected ? "success" : "default"} text={flow.status.connected ? "Diagramador activo" : "Esperando al diagramador"} />
          <Typography.Text type="secondary" style={{ fontSize: 12 }}>
            {nodes ? `${flow.diagram?.name || "Diagrama"} · ${nodes} nodos · ${timeAgo(flow.status.lastAt)}` : "Sin diagrama recibido"}
          </Typography.Text>
        </div>
        {flow.status.error && <Alert type="error" showIcon message={flow.status.error} />}

        <div className="vd-flow__row">
          <span><ThunderboltOutlined /> Generar vistas automáticamente</span>
          <Switch checked={flow.auto} onChange={flow.setAuto} />
        </div>
        <Space wrap>
          <Button icon={<SyncOutlined />} onClick={() => { flow.requestDiagram(); flow.generateNow(); }}>Sincronizar ahora</Button>
          <Button icon={<EyeOutlined />} onClick={() => onOpenFrame(null)} disabled={!autoFrames.length}>Ver todas</Button>
        </Space>

        {nodes > 0 && report.plans.length === 0 && (
          <Alert type="info" showIcon message="Agregue un nodo Pantalla"
            description="Solo los nodos Pantalla crean pantallas. Conecte después de cada Pantalla las acciones, decisiones y alertas que ocurren en ella." />
        )}
        {report.unassigned.length > 0 && (
          <Alert type="warning" showIcon message={`${report.unassigned.length} nodo(s) sin Pantalla`}
            description={`No aparecen en ninguna vista hasta que una Pantalla los conecte: ${report.unassigned.map((u) => u.label).join(", ")}.`} />
        )}
        <div>
          <Typography.Text strong>Pantallas generadas</Typography.Text>{" "}
          <Typography.Text type="secondary">({stats.linked} vinculadas · {stats.detached} editadas{stats.orphans ? ` · ${stats.orphans} sin nodo` : ""})</Typography.Text>
        </div>
        <List
          size="small"
          bordered
          locale={{ emptyText: "Agregue nodos Pantalla en el diagrama" }}
          dataSource={autoFrames}
          renderItem={(f) => (
            <List.Item
              className="vd-flow__item"
              onClick={() => onOpenFrame(f.id)}
              actions={[
                f.auto.detached ? (
                  <Tooltip key="r" title="Descartar cambios manuales y volver a generar desde el diagrama">
                    <Button size="small" type="text" icon={<LinkOutlined />} onClick={(e) => { e.stopPropagation(); actions.relinkFrame(f.id); }} disabled={f.auto.orphan} />
                  </Tooltip>
                ) : (
                  <Tooltip key="u" title="Desvincular: el diagrama ya no la modificará">
                    <Button size="small" type="text" icon={<DisconnectOutlined />} onClick={(e) => { e.stopPropagation(); actions.unlinkFrame(f.id); }} />
                  </Tooltip>
                ),
              ]}
            >
              <Space size={6} wrap>
                <Typography.Text>{f.name}</Typography.Text>
                {f.auto.kind && <Tag>{f.auto.kind}</Tag>}
                {f.auto.orphan ? <Tag color="red">Nodo eliminado</Tag> : f.auto.detached ? <Tag color="orange" icon={<EditOutlined />}>Editada</Tag> : <Tag color="green" icon={<ApiOutlined />}>Vinculada</Tag>}
              </Space>
            </List.Item>
          )}
        />

        <Collapse
          size="small"
          items={[
            {
              key: "campos",
              label: "Cómo se construyen las pantallas",
              children: (
                <div className="vd-flow__help">
                  <p><b>Solo el nodo Pantalla crea una pantalla.</b> Lo que conecte después de ella, hasta la siguiente Pantalla, construye su contenido:</p>
                  <ul>
                    <li><b>Acción con campos</b> → sección de formulario con su botón.</li>
                    <li><b>Acción sin campos</b> → botón de comando (Guardar, Aprobar…).</li>
                    <li><b>Decisión</b> → selector del resultado y una pestaña por rama con su contenido.</li>
                    <li><b>Alerta</b> → aviso en ese punto del flujo.</li>
                    <li><b>Agente de IA</b> → panel de proceso con los modelos y herramientas conectados.</li>
                    <li><b>Otra Pantalla</b> → botón de navegación; la otra recibe "Volver a…".</li>
                    <li><b>Disparador → Pantalla</b> → "Se abre con…".</li>
                  </ul>
                  <p>Plantilla por el subtítulo de la Pantalla: <i>listado / consulta / bandeja</i> → filtros + tabla (columnas = campos); <i>detalle / ficha</i> → ficha de solo lectura; si no, sus campos forman un formulario de datos.</p>
                  <p>Campos: en la <b>Descripción</b>, una línea por campo:</p>
                  <pre>{`Cliente: lista (ACME|Globex)
Fecha de visita: fecha
Horas: número
Observaciones: texto largo
Requiere repuesto: sí/no`}</pre>
                  <p>Si edita a mano una pantalla generada queda <b>Editada</b> y el diagrama ya no la cambia; <LinkOutlined /> la vuelve a generar.</p>
                </div>
              ),
            },
          ]}
        />
      </Space>
    </div>
  );
}
