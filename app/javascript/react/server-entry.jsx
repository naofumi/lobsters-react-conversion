import readline from "node:readline";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { StoryListPage } from "./StoryList";

const components = { StoryListPage };
const lines = readline.createInterface({ input: process.stdin, terminal: false });

lines.on("line", (line) => {
  try {
    const { component, props } = JSON.parse(line);
    const html = renderToString(createElement(components[component], props));
    process.stdout.write(`${JSON.stringify({ html })}\n`);
  } catch (error) {
    const message = error && error.stack ? error.stack : String(error);
    process.stdout.write(`${JSON.stringify({ error: message })}\n`);
  }
});
