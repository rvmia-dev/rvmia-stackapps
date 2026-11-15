import React from "react";
import AppCard from "../components/AppCard.jsx";
import { STACK_APPS } from "../model/apps.js";
import { navigateTo } from "../../../platform/routing/useAppRoute.js";
import styles from "./AppsIndexPage.module.css";

export default function AppsIndexPage() {
  return (
    <section className={styles.page} aria-labelledby="stack-title">
      <div className={styles.intro}><p>RVMIA · WORKSPACE</p><h1 id="stack-title">Stack Apps</h1><span>Aplicaciones independientes para diseñar y documentar soluciones.</span></div>
      <div className={styles.grid}>{STACK_APPS.map((app) => <AppCard key={app.id} app={app} onOpen={() => navigateTo(app.route)} />)}</div>
    </section>
  );
}

