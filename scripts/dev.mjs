// npm run dev: start the API (port 8000) and the storefront (port 5173) together.
// Press Ctrl+C to stop both.
import { spawn, spawnSync } from "node:child_process";
import { BACKEND, FRONTEND, IS_WINDOWS, VENV_PYTHON, requireSetup } from "./lib.mjs";

requireSetup();

const children = [];

function start(label, command, args, cwd, shell = false) {
  const child = spawn(command, args, { cwd, shell, stdio: ["ignore", "pipe", "pipe"] });
  const prefix = (chunk) =>
    chunk
      .toString()
      .split(/\r?\n/)
      .filter((line) => line.length > 0)
      .map((line) => `[${label}] ${line}`)
      .join("\n");
  child.stdout.on("data", (chunk) => console.log(prefix(chunk)));
  child.stderr.on("data", (chunk) => console.error(prefix(chunk)));
  child.on("exit", (code) => {
    console.log(`[${label}] stopped${code ? ` (exit code ${code})` : ""}`);
    stopAll(code ?? 0);
  });
  children.push(child);
}

let stopping = false;
function stopAll(code = 0) {
  if (stopping) return;
  stopping = true;
  for (const child of children) {
    if (child.exitCode !== null) continue;
    if (IS_WINDOWS) {
      spawnSync("taskkill", ["/pid", String(child.pid), "/T", "/F"], { stdio: "ignore" });
    } else {
      child.kill("SIGTERM");
    }
  }
  setTimeout(() => process.exit(code), 300);
}

process.on("SIGINT", () => stopAll(0));
process.on("SIGTERM", () => stopAll(0));

start(
  "api",
  VENV_PYTHON,
  ["-m", "uvicorn", "app.main:app", "--reload", "--host", "127.0.0.1", "--port", "8000"],
  BACKEND,
);
start("web", "npm", ["run", "dev"], FRONTEND, IS_WINDOWS);

console.log("VoltShop Demo is starting. Open http://localhost:5173 (API docs: http://127.0.0.1:8000/docs)");
