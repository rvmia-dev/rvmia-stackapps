// SERVICIO › HTML estático: renderiza la vista con antd real y extrae su CSS (css-in-js).
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createCache, extractStyle, StyleProvider } from "@ant-design/cssinjs";
import { ConfigProvider } from "antd";
import esES from "antd/locale/es_ES";
import { renderTree } from "../view/renderers/renderNode.jsx";
import { projectToDiagram, STACK_INTERCHANGE_FORMAT, STACK_INTERCHANGE_VERSION } from "./viewDiagramAdapter.js";

const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

/**
 * @param frames  uno o varios frames { name, tree }. Con varios, se genera un índice y una sección por frame.
 * @param title   título del documento
 */
export function toHtml(frames, title = "Vista", sourceProject = null) {
  const list = Array.isArray(frames) ? frames : [{ name: frames.props?.title, tree: frames }];
  const cache = createCache();
  const multi = list.length > 1;
  const markup = renderToStaticMarkup(
    <StyleProvider cache={cache} hashPriority="high">
      <ConfigProvider locale={esES} theme={{ token: { colorPrimary: "#1677ff", borderRadius: 6 } }}>
        {multi && (
          <nav className="vd-index">{list.map((f, i) => <a key={i} href={`#frame-${i + 1}`}>{f.name}</a>)}</nav>
        )}
        {list.map((f, i) => (
          <section key={i} id={`frame-${i + 1}`} className={multi ? "vd-frame-section" : undefined}>
            {renderTree(f.tree, { mode: "export" })}
          </section>
        ))}
      </ConfigProvider>
    </StyleProvider>
  );
  const styles = extractStyle(cache);
  title = esc(title);
  const project = sourceProject || { version: 2, name: title, activeId: list[0]?.id, frames: list };
  const interchange = JSON.stringify({ format: STACK_INTERCHANGE_FORMAT, version: STACK_INTERCHANGE_VERSION, kind: "views-and-flow", project, diagram: projectToDiagram(project) }).replace(/</g, "\\u003c");
  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Google+Sans+Flex:wght@100..1000&display=swap" rel="stylesheet" />
<title>${title}</title>
${styles}
<style>
  body { margin: 0; background: #f5f5f5; font-family: "Google Sans Flex", "Google Sans", Roboto, Arial, sans-serif; }
  .vd-page { max-width: 1280px; margin: 0 auto; }
  .vd-index { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 16px; }
  .vd-index a { padding: 4px 12px; background: #fff; border: 1px solid #d9d9d9; border-radius: 16px; color: #1677ff; text-decoration: none; }
  .vd-frame-section { background: #fff; border-radius: 8px; padding: 16px; margin-bottom: 24px; box-shadow: 0 1px 3px rgba(0,0,0,.08); }
  .vd-modal-mock { background: #fff; border-radius: 8px; box-shadow: 0 6px 16px rgba(0,0,0,.12); margin: 16px auto; max-width: 100%; }
  .vd-modal-mock__head { padding: 16px 24px; font-weight: 600; border-bottom: 1px solid #f0f0f0; }
  .vd-modal-mock__body { padding: 16px 24px; }
  .vd-modal-mock__foot { padding: 10px 16px; border-top: 1px solid #f0f0f0; display: flex; gap: 8px; justify-content: flex-end; }
</style>
</head>
<body>
<div class="vd-page">${markup}</div>
<script type="application/json" id="stack-apps-data">${interchange}</script>
</body>
</html>`;
}


