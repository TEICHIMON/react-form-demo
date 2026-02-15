import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import SettingsPage from "./pages/SettingsPage";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <SettingsPage />
  </StrictMode>
);
