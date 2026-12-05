import { createRoot } from "react-dom/client";
import { Proof } from "./Proof";

function mountReactProof() {
  const el = document.getElementById("react-proof");
  if (!el) return;
  createRoot(el).render(<Proof />);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", mountReactProof);
} else {
  mountReactProof();
}
