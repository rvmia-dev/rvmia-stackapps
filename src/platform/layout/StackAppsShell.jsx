import React from "react";
import { Button, Space } from "antd";
import { ApartmentOutlined, LayoutOutlined, CompassOutlined, SettingOutlined } from "@ant-design/icons";
import { APP_ROUTES } from "../routing/appRoutes.js";
import { navigateTo } from "../routing/useAppRoute.js";
import styles from "./StackAppsShell.module.css";

export default function StackAppsShell({ children, currentApp }) {
  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <Button type="text" className={styles.brand} aria-label="Inicio RVMIA Apps Stack" title="RVMIA Apps Stack" onClick={() => navigateTo(APP_ROUTES.home)}>
          <img className={styles.logo} src="/rvmia-logo.png" alt="RVMIA SAS" />
        </Button>
        <Space wrap className={styles.navigation}>
          <Button type={currentApp === "flows" ? "primary" : "text"} icon={<ApartmentOutlined />} onClick={() => navigateTo(APP_ROUTES.flows)}>Diagramas de flujo</Button>
          <Button type={currentApp === "views" ? "primary" : "text"} icon={<LayoutOutlined />} onClick={() => navigateTo(APP_ROUTES.views)}>Diseñador de vistas</Button>
          <Button type={currentApp === "drafting" ? "primary" : "text"} icon={<CompassOutlined />} onClick={() => navigateTo(APP_ROUTES.drafting)}>Dibujo técnico 2D</Button>
          <Button type={currentApp === "industrial" ? "primary" : "text"} icon={<SettingOutlined />} onClick={() => navigateTo(APP_ROUTES.industrial)}>Diseño industrial</Button>
        </Space>
      </header>
      <main className={styles.content}>{children}</main>
    </div>
  );
}

