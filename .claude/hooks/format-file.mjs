// PostToolUse hook for Edit and Write: format the file Claude just changed.
// Python files go through Ruff (from backend/.venv), storefront files through Prettier.
// Never blocks: if a formatter is missing or fails, the edit stands as it is.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const root = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();

let input = {};
try {
  input = JSON.parse(readFileSync(0, "utf8"));
} catch {
  process.exit(0);
}
const filePath = input?.tool_input?.file_path;
if (!filePath || !existsSync(filePath)) process.exit(0);

const python =
  process.platform === "win32"
    ? path.join(root, "backend", ".venv", "Scripts", "python.exe")
    : path.join(root, "backend", ".venv", "bin", "python");
const prettier = path.join(root, "frontend", "node_modules", "prettier", "bin", "prettier.cjs");

if (filePath.endsWith(".py") && existsSync(python)) {
  spawnSync(python, ["-m", "ruff", "format", filePath], { cwd: path.join(root, "backend"), stdio: "ignore" });
} else if (/\.(ts|tsx|css|json)$/.test(filePath) && filePath.includes("frontend") && existsSync(prettier)) {
  spawnSync(process.execPath, [prettier, "--write", filePath], {
    cwd: path.join(root, "frontend"),
    stdio: "ignore",
  });
}
process.exit(0);
