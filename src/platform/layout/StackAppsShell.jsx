import React from "react";
import { Button, Space } from "antd";
import { AppstoreOutlined, ApartmentOutlined, LayoutOutlined } from "@ant-design/icons";
import { APP_ROUTES } from "../routing/appRoutes.js";
import { navigateTo } from "../routing/useAppRoute.js";
import styles from "./StackAppsShell.module.css";

export default function StackAppsShell({ children, currentApp }) {
  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <Button type="text" className={styles.brand} icon={<AppstoreOutlined />} onClick={() => navigateTo(APP_ROUTES.home)}>RVMIA Apps Stack</Button>
        <Space wrap className={styles.navigation}>
          <Button type={currentApp === "flows" ? "primary" : "text"} icon={<ApartmentOutlined />} onClick={() => navigateTo(APP_ROUTES.flows)}>Diagramas de flujo</Button>
          <Button type={currentApp === "views" ? "primary" : "text"} icon={<LayoutOutlined />} onClick={() => navigateTo(APP_ROUTES.views)}>Diseñador de vistas</Button>
        </Space>
      </header>
      <main className={styles.content}>{children}</main>
    </div>
  );
}
