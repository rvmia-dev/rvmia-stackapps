// VISTA › Barra superior: proyecto, archivo, historial, dispositivo del frame, tema y exportar.
import React, { useEffect, useRef, useState } from "react";
import { App, Button, Dropdown, Grid, Input, List, Modal, Popconfirm, Segmented, Space, Switch, Tooltip } from "antd";
import {
  DesktopOutlined, TabletOutlined, MobileOutlined, ExportOutlined,
  FileAddOutlined, FolderOpenOutlined, SaveOutlined, UploadOutlined, AppstoreOutlined, SettingOutlined, DeleteOutlined,
  MoonOutlined, SunOutlined, FullscreenOutlined, FullscreenExitOutlined,
} from "@ant-design/icons";
import { useEditor } from "../../controller/EditorContext.jsx";
import { useTheme } from "../../controller/ThemeContext.jsx";
import HistoryControls from "./HistoryControls.jsx";
import CanvasSettings from "./CanvasSettings.jsx";
import { fromJson, toJson } from "../../services/exportJson.js";
import { downloadText, readFileText, slug } from "../../services/files.js";
import { deleteNamed, listSaved, saveNamed } from "../../services/storage.js";
import { normalizeProject } from "../../model/project.js";
import { syncFlow } from "../../model/flowToViews.js";
import { STACK_INTERCHANGE_FORMAT } from "../../services/viewDiagramAdapter.js";
import { pickProjectFile } from "../../services/projectFile.js";

export default function Toolbar({ compact, onOpenPalette, onOpenInspector, focusMode, onToggleFocus, onExport }) {
  const { state, actions } = useEditor();
  const { isDark, toggle } = useTheme();
  // Etiquetas de dispositivo solo en pantallas muy anchas: así la barra cabe en una línea
  const xxl = !!Grid.useBreakpoint().xxl;
  const { message, modal } = App.useApp();
  const importFileRef = useRef();
  const openProjectFileRef = useRef();
  const [savedOpen, setSavedOpen] = useState(false);
  const [savingFile, setSavingFile] = useState(false);
  const [newProjectOpen, setNewProjectOpen] = useState(false);
  const [newProjectName, setNewProjectName] = useState("Proyecto nuevo");
  const [creatingProject, setCreatingProject] = useState(false);
  const [saved, setSaved] = useState({});
  const [name, setName] = useState(state.project.name);

  useEffect(() => setName(state.project.name), [state.project.name]);

  const replaceProject = (project, sourceLabel, successLabel, fileHandle = null) => {
    const apply = async () => {
      await actions.load(project, fileHandle);
      message.success(successLabel);
    };
    if (state.past.length) {
      modal.confirm({
        title: "¿Reemplazar el proyecto actual?",
        content: `Se cargará ${sourceLabel}. Los cambios actuales dejarán de estar en el editor.`,
        okText: "Reemplazar",
        cancelText: "Cancelar",
        onOk: apply,
      });
      return;
    }
    apply();
  };

  const handleOpenProject = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      if (!/\.json$/i.test(file.name) && file.type !== "application/json") throw new Error("Selecciona un archivo de proyecto JSON.");
      if (file.size > 25 * 1024 * 1024) throw new Error("El proyecto supera el límite de 25 MB.");
      const project = fromJson(await readFileText(file));
      replaceProject(project, `"${project.name}" desde ${file.name}`, `Proyecto "${project.name}" abierto (${project.frames.length} pantallas).`);
    } catch (err) {
      console.error("[ARCHIVO › ABRIR PROYECTO]", err);
      message.error(err?.message || "No se pudo abrir el proyecto.");
    }
  };

  const openProjectFromDisk = async () => {
    try {
      const { project, fileName, handle } = await pickProjectFile();
      replaceProject(project, `"${project.name}" desde ${fileName}`, `Proyecto "${project.name}" abierto (${project.frames.length} pantallas).`, handle);
    } catch (err) {
      if (err?.name === "AbortError") return;
      if (err?.code === "FILE_SYSTEM_ACCESS_UNSUPPORTED") {
        openProjectFileRef.current?.click();
        return;
      }
      console.error("[ARCHIVO › ABRIR PROYECTO]", err);
      message.error(err?.message || "No se pudo abrir el proyecto.");
    }
  };

  const handleImport = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      if (file.size > 25 * 1024 * 1024) throw new Error("El archivo supera el límite de 25 MB.");
      const text = await readFileText(file);
      let project;
      try { project = fromJson(text); }
      catch (projectError) {
        let interchange;
        try { interchange = JSON.parse(text); } catch {
          const html = new DOMParser().parseFromString(text, "text/html");
          const payload = html.getElementById("df-import-data") || html.getElementById("stack-apps-data");
          if (!payload) throw projectError;
          const parsed = JSON.parse(payload.textContent || "null");
          interchange = parsed?.diagram ? parsed : { diagram: parsed };
        }
        if ((interchange?.format && interchange.format !== STACK_INTERCHANGE_FORMAT) || !interchange?.diagram) throw projectError;
        project = syncFlow(state.project, interchange.diagram);
        if (project === state.project) throw new Error("El archivo no contiene pantallas importables.");
      }
      replaceProject(project, `el archivo ${file.name}`, `Proyecto "${project.name}" importado (${project.frames.length} pantallas).`);
    } catch (err) {
      console.error("[ARCHIVO › IMPORTAR]", err);
      message.error(err.message || "No se pudo importar el archivo.");
    }
  };

  const handleSaveFile = async () => {
    setSavingFile(true);
    try { await actions.saveFile(); }
    catch (err) { console.error("[ARCHIVO › GUARDAR DESDE BARRA]", err); message.error(err?.message || "No se pudo guardar el archivo."); }
    finally { setSavingFile(false); }
  };

  const handleSaveNamed = () => {
    try {
      saveNamed(state.project.name, state.project);
      message.success(`Proyecto guardado como "${state.project.name}"`);
    } catch (err) {
      console.error("[ARCHIVO › GUARDAR]", err);
      message.error("No se pudo guardar en el navegador.");
    }
  };

  const openSaved = () => { setSaved(listSaved()); setSavedOpen(true); };

  const openOne = (key, item) => {
    try {
      // Versiones antiguas guardaban solo { tree }: normalizeProject las convierte en proyecto
      actions.load(normalizeProject(structuredClone(item.project || item.tree)));
      setSavedOpen(false);
      message.success(`"${key}" abierto`);
    } catch (err) {
      console.error("[ARCHIVO › ABRIR]", err);
      message.error(`No se pudo abrir: ${err.message}`);
    }
  };

  const handleNew = () => {
    setNewProjectName("Proyecto nuevo");
    setNewProjectOpen(true);
  };

  const createNewProject = async () => {
    const projectName = newProjectName.trim();
    if (!projectName) {
      message.warning("Escribe un nombre para el proyecto.");
      return;
    }
    setCreatingProject(true);
    try {
      await actions.reset(projectName);
      setNewProjectOpen(false);
      message.success(`Proyecto "${projectName}" creado. Usa Guardar proyecto para elegir dónde guardar el archivo.`);
    } catch (err) {
      console.error("[ARCHIVO › CREAR PROYECTO]", err);
      message.error(err?.message || "No se pudo crear el proyecto.");
    } finally {
      setCreatingProject(false);
    }
  };

  const fileItems = [
    { key: "new", icon: <FileAddOutlined />, label: "Nuevo proyecto", onClick: handleNew },
    { key: "saveas", icon: <SaveOutlined />, label: "Guardar como…", onClick: async () => {
      try {
        const fileName = await actions.saveFileAs();
        if (!fileName && typeof window.showSaveFilePicker !== "function") {
          downloadText(slug(state.project.name) + ".json", toJson(state.project), "application/json");
          message.info("Se descargó una copia JSON. Este navegador no permite asociar un archivo para autoguardado.");
        }
      } catch (err) {
        if (err?.code === "FILE_SYSTEM_ACCESS_UNSUPPORTED") {
          downloadText(slug(state.project.name) + ".json", toJson(state.project), "application/json");
          message.info("Se descargó una copia JSON. El navegador no permite asociar un archivo para autoguardado.");
          return;
        }
        message.error(err?.message || "No se pudo guardar una copia del proyecto.");
      }
    } },
    { key: "save", icon: <SaveOutlined />, label: "Guardar una copia en este navegador", onClick: handleSaveNamed },
    { key: "open", icon: <FolderOpenOutlined />, label: "Abrir guardados en este navegador…", onClick: openSaved },
    { type: "divider" },
    { key: "import", icon: <UploadOutlined />, label: "Importar diagrama (JSON o HTML)…", onClick: () => importFileRef.current?.click() },
    { key: "exportjson", icon: <ExportOutlined />, label: "Descargar JSON", onClick: () => downloadText(`${slug(state.project.name)}.json`, toJson(state.project), "application/json") },
  ];

  return (
    <div className="vd-toolbar">
      <Space size={8} wrap>
        <Button icon={<AppstoreOutlined />} onClick={onOpenPalette} disabled={state.overview} title="Mostrar u ocultar nodos y componentes">{compact ? "" : "Nodos"}</Button>
        <span className="vd-brand">Diseñador de vistas</span>
        <Input
          className="vd-project-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onBlur={() => actions.renameProject(name)}
          onPressEnter={(e) => e.currentTarget.blur()}
          variant="borderless"
          title="Nombre del proyecto"
        />
        <Button icon={<FolderOpenOutlined />} onClick={openProjectFromDisk}>Abrir proyecto</Button>
        <Dropdown menu={{ items: fileItems }}><Button>Archivo</Button></Dropdown>
        <Button icon={<SettingOutlined />} onClick={onOpenInspector} disabled={state.overview} title="Mostrar u ocultar propiedades">{compact ? "" : "Propiedades"}</Button>
        <Button icon={focusMode ? <FullscreenExitOutlined /> : <FullscreenOutlined />} onClick={onToggleFocus} title={focusMode ? "Salir de área completa" : "Ver área de trabajo completa"}>{compact ? "" : focusMode ? "Vista normal" : "Área completa"}</Button>
        <HistoryControls compact={compact} />
      </Space>
      <Space size={8} wrap>
        <Tooltip title="Dispositivo del frame actual">
          <Segmented
            value={state.device}
            title="Dispositivo del frame"
            onChange={actions.setDevice}
            disabled={state.overview}
            options={[
              { value: "desktop", icon: <DesktopOutlined />, label: compact || !xxl ? "" : "Escritorio" },
              { value: "tablet", icon: <TabletOutlined />, label: compact || !xxl ? "" : "Tablet" },
              { value: "mobile", icon: <MobileOutlined />, label: compact || !xxl ? "" : "Celular" },
            ]}
          />
        </Tooltip>
        <CanvasSettings compact={compact} />
        <Tooltip title={isDark ? "Vista diurna" : "Vista nocturna"}>
          <Switch checked={isDark} onChange={toggle} checkedChildren={<MoonOutlined />} unCheckedChildren={<SunOutlined />} />
        </Tooltip>
        <Tooltip title={"Guardar proyecto JSON · " + (state.saveStatus || "guardado local")}>
          <Button type="primary" icon={<SaveOutlined />} loading={savingFile} onClick={handleSaveFile}>{compact ? "" : "Guardar proyecto"}</Button>
        </Tooltip>
        {!compact && <span className="vd-save-status" role="status" aria-live="polite">{state.saveStatus}</span>}
        <Button icon={<ExportOutlined />} onClick={onExport}>{compact ? "" : "Exportar"}</Button>
      </Space>
      <input ref={openProjectFileRef} type="file" accept=".json,application/json" hidden onChange={handleOpenProject} />
      <input ref={importFileRef} type="file" accept=".json,.html,.htm,application/json,text/html" hidden onChange={handleImport} />

      <Modal
        open={newProjectOpen}
        title="Crear proyecto"
        okText="Crear proyecto"
        cancelText="Cancelar"
        confirmLoading={creatingProject}
        onOk={createNewProject}
        onCancel={() => setNewProjectOpen(false)}
        destroyOnHidden
      >
        <p>El proyecto iniciará con una pantalla vacía y reemplazará el contenido actual. Guarda antes una copia en el navegador o en un archivo si necesitas conservarlo.</p>
        <Input autoFocus maxLength={100} value={newProjectName} onChange={(event) => setNewProjectName(event.target.value)} onPressEnter={createNewProject} placeholder="Nombre del proyecto" />
      </Modal>

      <Modal open={savedOpen} onCancel={() => setSavedOpen(false)} footer={null} title="Proyectos guardados en este navegador">
        <List
          locale={{ emptyText: "No hay proyectos guardados" }}
          dataSource={Object.entries(saved).sort((a, b) => (b[1].savedAt || "").localeCompare(a[1].savedAt || ""))}
          renderItem={([key, item]) => (
            <List.Item actions={[
              <Button key="o" type="link" onClick={() => openOne(key, item)}>Abrir</Button>,
              <Popconfirm key="d" title="¿Eliminar este proyecto guardado?" okText="Eliminar" cancelText="Cancelar" onConfirm={() => {
                try { deleteNamed(key); setSaved(listSaved()); } catch (err) { console.error("[ARCHIVO › ELIMINAR]", err); message.error("No se pudo eliminar."); }
              }}><Button type="link" danger icon={<DeleteOutlined />} /></Popconfirm>,
            ]}>
              <List.Item.Meta
                title={key}
                description={`${item.project?.frames?.length ?? 1} frame(s) · ${item.savedAt ? new Date(item.savedAt).toLocaleString("es-CO") : ""}`}
              />
            </List.Item>
          )}
        />
      </Modal>
    </div>
  );
}
