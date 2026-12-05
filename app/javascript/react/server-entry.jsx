import readline from "node:readline";
import { renderToString } from "react-dom/server";
import { StoryListDetail } from "./StoryListDetail";

const lines = readline.createInterface({ input: process.stdin, terminal: false });

lines.on("line", (line) => {
  try {
    const props = JSON.parse(line);
    const html = renderToString(<StoryListDetail {...props} />);
    process.stdout.write(`${JSON.stringify({ html })}\n`);
  } catch (error) {
    const message = error && error.stack ? error.stack : String(error);
    process.stdout.write(`${JSON.stringify({ error: message })}\n`);
  }
});
