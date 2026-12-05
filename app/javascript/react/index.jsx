import { createRoot, hydrateRoot } from "react-dom/client";
import { Proof } from "./Proof";
import { StoryListPage } from "./StoryList";

function mountReactProof() {
  const el = document.getElementById("react-proof");
  if (!el) return;
  createRoot(el).render(<Proof />);
}

function mountStoryList() {
  const script = document.getElementById("story-list-payload");
  if (!script || script.dataset.hydrated) return;
  const props = JSON.parse(script.textContent);
  const page = document.getElementById("story-list-page");
  if (page) hydrateRoot(page, <StoryListPage {...props} />);
  script.dataset.hydrated = "true";
}

function mountReact() {
  mountStoryList();
  mountReactProof();
}

// Module scripts run after the document is parsed and before DOMContentLoaded,
// so hydration finishes before user.js rewrites timestamps and CSRF tokens.
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", mountReact);
} else {
  mountReact();
}
