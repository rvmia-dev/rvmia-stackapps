// Punto de entrada: tema (claro/nocturno) + idioma es_ES del ERP (antd 5).
import React from "react";
import ReactDOM from "react-dom/client";
import { App as AntApp } from "antd";
import "dayjs/locale/es";
import App from "./App.jsx";
import { ThemeProvider } from "./controller/ThemeContext.jsx";
import "./styles/app.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ThemeProvider>
      <AntApp>
        <App />
      </AntApp>
    </ThemeProvider>
  </React.StrictMode>
);
