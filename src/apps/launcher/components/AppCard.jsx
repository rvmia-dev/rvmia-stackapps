import React from "react";
import { Button } from "antd";
import { ArrowRightOutlined } from "@ant-design/icons";
import styles from "./AppCard.module.css";

export default function AppCard({ app, onOpen }) {
  const { Icon } = app;
  return (
    <article className={styles.card} style={{ "--app-accent": app.accent }}>
      <div className={styles.icon}><Icon aria-hidden="true" /></div>
      <p className={styles.name}>{app.name}</p>
      <h2>{app.title}</h2>
      <p className={styles.description}>{app.description}</p>
      <Button type="primary" icon={<ArrowRightOutlined />} iconPosition="end" onClick={onOpen}>Abrir aplicación</Button>
    </article>
  );
}
