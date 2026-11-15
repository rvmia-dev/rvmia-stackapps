import React from "react";
import { EditorProvider } from "../../controller/EditorContext.jsx";
import EditorLayout from "../../view/layout/EditorLayout.jsx";

export default function SwViewsDesingApp() {
  return <EditorProvider><EditorLayout /></EditorProvider>;
}
