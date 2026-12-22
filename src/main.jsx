import "@fontsource-variable/dm-sans";
import "@fontsource-variable/newsreader/wght-italic.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { setupInstall } from "./features/app/install";
setupInstall();
import App from "./app/App";
import "./styles/index.css";
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
