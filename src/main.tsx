import React from "react";
import { createRoot } from "react-dom/client";
import { App } from "./app/App";
import "./themes/base.css";
import "./themes/unsw.css";

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
