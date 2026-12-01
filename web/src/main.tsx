import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import "./styles.css";

const root = document.getElementById("root");
if (!root) {
  throw new Error("Root element not found");
}

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>
);

new PerformanceObserver((list) => {
  const entry = list.getEntries().at(-1);
  if (entry) console.log(`LCP: ${Math.round(entry.startTime)} ms`);
}).observe({ type: "largest-contentful-paint", buffered: true });
