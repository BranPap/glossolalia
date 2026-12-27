import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./screens/App";
import { PasswordGate } from "./screens/PasswordGate";
import "./theme.css";

// The game used to live at /play/, and old links there still open it. A redirect would hide
// which site a visitor came from, so the address is only tidied once the page is open.
if (/^\/play(\/|$)/.test(location.pathname)) {
  history.replaceState(null, "", `/${location.search}${location.hash}`);
}

const root = document.getElementById("root");
if (!root) throw new Error("index.html has no #root element");

createRoot(root).render(
  <StrictMode>
    <PasswordGate>
      <App />
    </PasswordGate>
  </StrictMode>,
);
