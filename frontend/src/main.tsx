import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import "./styles/dark-tailwind.css";
import { reloadForStaleChunk } from "./lib/staleChunk";

// A code file from an older deploy failed to load: reload to get the current build.
window.addEventListener("vite:preloadError", (event) => {
  if (reloadForStaleChunk()) event.preventDefault();
});

createRoot(document.getElementById("root")!).render(<App />);
