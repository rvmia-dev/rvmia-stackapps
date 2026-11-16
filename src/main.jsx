import React from "react";
import ReactDOM from "react-dom/client";
import { App as AntApp, ConfigProvider } from "antd";
import "dayjs/locale/es";
import App from "./App.jsx";
import { ThemeProvider } from "./controller/ThemeContext.jsx";
import "./styles/app.css";

const RVMIA_UI_THEME = {
  token: {
    colorPrimary: "#67955a",
    colorLink: "#354659",
    fontFamily: '"Google Sans Flex", "Google Sans", Roboto, Arial, sans-serif',
    borderRadius: 8,
  },
};

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ConfigProvider theme={RVMIA_UI_THEME}>
      <ThemeProvider>
        <AntApp><App /></AntApp>
      </ThemeProvider>
    </ConfigProvider>
  </React.StrictMode>,
);
