import { createRoot, hydrateRoot } from "react-dom/client";
import { Proof } from "./Proof";
import { StoryListDetail } from "./StoryListDetail";

function mountReactProof() {
  const el = document.getElementById("react-proof");
  if (!el) return;
  createRoot(el).render(<Proof />);
}

function mountStoryListDetails() {
  for (const script of document.querySelectorAll("script.story-list-detail-props")) {
    if (script.dataset.hydrated) continue;
    const el = script.previousElementSibling;
    if (!el) continue;
    const props = JSON.parse(script.textContent);
    hydrateRoot(el, <StoryListDetail {...props} />);
    script.dataset.hydrated = "true";
  }
}

function mountReact() {
  mountStoryListDetails();
  mountReactProof();
}

// Module scripts run after the document is parsed and before DOMContentLoaded,
// so hydration finishes before user.js rewrites timestamps and CSRF tokens.
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", mountReact);
} else {
  mountReact();
}
