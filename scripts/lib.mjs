// Shared helpers for the npm scripts. Written in plain Node so they behave the same on
// macOS, Linux and native Windows.
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const BACKEND = path.join(ROOT, "backend");
export const FRONTEND = path.join(ROOT, "frontend");
export const IS_WINDOWS = process.platform === "win32";
export const VENV_DIR = path.join(BACKEND, ".venv");
export const VENV_PYTHON = IS_WINDOWS
  ? path.join(VENV_DIR, "Scripts", "python.exe")
  : path.join(VENV_DIR, "bin", "python");

export const MIN_NODE = [22, 12];
export const MIN_PYTHON = [3, 11];

export function versionAtLeast(version, minimum) {
  const parts = version.split(".").map(Number);
  for (let i = 0; i < minimum.length; i += 1) {
    if ((parts[i] ?? 0) > minimum[i]) return true;
    if ((parts[i] ?? 0) < minimum[i]) return false;
  }
  return true;
}

/** Run a command, streaming its output. Returns the exit code. */
export function run(command, args, { cwd = ROOT, shell = false } = {}) {
  const result = spawnSync(command, args, { cwd, stdio: "inherit", shell });
  if (result.error) {
    console.error(`Could not run ${command}: ${result.error.message}`);
    return 1;
  }
  return result.status ?? 1;
}

/** Run npm. On Windows npm is a .cmd file, which Node can only start through a shell. */
export function runNpm(args, cwd) {
  return run("npm", args, { cwd, shell: IS_WINDOWS });
}

/** Run a command quietly and return its trimmed output, or null if it fails. */
export function capture(command, args, { shell = false } = {}) {
  const result = spawnSync(command, args, { encoding: "utf8", shell });
  if (result.error || result.status !== 0) return null;
  return `${result.stdout ?? ""}${result.stderr ?? ""}`.trim();
}

export function requireSetup() {
  if (!existsSync(VENV_PYTHON) || !existsSync(path.join(FRONTEND, "node_modules"))) {
    console.error("The app isn't set up yet. Run `npm run setup` first.");
    process.exit(1);
  }
}

export function step(message) {
  console.log(`\n▶ ${message}`);
}
