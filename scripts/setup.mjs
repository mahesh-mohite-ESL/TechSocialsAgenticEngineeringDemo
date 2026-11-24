// npm run setup: create the Python virtual environment, install everything and load the
// demo data. Safe to run again; it keeps existing data.
import { randomBytes } from "node:crypto";
import { existsSync, writeFileSync } from "node:fs";
import path from "node:path";
import {
  BACKEND,
  FRONTEND,
  IS_WINDOWS,
  MIN_NODE,
  MIN_PYTHON,
  VENV_DIR,
  VENV_PYTHON,
  capture,
  run,
  runNpm,
  step,
  versionAtLeast,
} from "./lib.mjs";

function fail(message) {
  console.error(`\n✗ ${message}`);
  process.exit(1);
}

function findPython() {
  const candidates = IS_WINDOWS
    ? [["py", ["-3"]], ["python", []], ["python3", []]]
    : [["python3", []], ["python", []]];
  for (const [command, prefix] of candidates) {
    const version = capture(command, [
      ...prefix,
      "-c",
      "import sys; print('%d.%d.%d' % sys.version_info[:3])",
    ]);
    if (version && /^\d+\.\d+\.\d+$/.test(version) && versionAtLeast(version, MIN_PYTHON)) {
      return { command, prefix, version };
    }
  }
  return null;
}

step("Checking Node.js");
if (!versionAtLeast(process.versions.node, MIN_NODE)) {
  fail(`Node.js ${MIN_NODE.join(".")} or newer is needed; you have ${process.versions.node}.`);
}
console.log(`Node.js ${process.versions.node}`);

if (!existsSync(VENV_PYTHON)) {
  step("Finding Python");
  const python = findPython();
  if (!python) fail(`Python ${MIN_PYTHON.join(".")} or newer wasn't found on your PATH.`);
  console.log(`Python ${python.version} (${python.command})`);

  step("Creating the virtual environment in backend/.venv");
  if (run(python.command, [...python.prefix, "-m", "venv", VENV_DIR]) !== 0) {
    fail("Couldn't create the virtual environment.");
  }
}

step("Installing backend packages");
if (
  run(VENV_PYTHON, ["-m", "pip", "install", "--disable-pip-version-check", "-r", "requirements-dev.txt"], {
    cwd: BACKEND,
  }) !== 0
) {
  fail("pip install failed. Check your network or proxy settings and run `npm run setup` again.");
}

const envFile = path.join(BACKEND, ".env");
if (!existsSync(envFile)) {
  step("Creating backend/.env with a local signing key");
  writeFileSync(
    envFile,
    `# Local settings for the VoltShop Demo API. Never commit this file.\nVOLTSHOP_SECRET_KEY=${randomBytes(32).toString("hex")}\n`,
  );
}

step("Loading the demo data");
if (run(VENV_PYTHON, ["-m", "app.seed"], { cwd: BACKEND }) !== 0) fail("Loading demo data failed.");

step("Installing frontend packages");
const npmArgs = existsSync(path.join(FRONTEND, "package-lock.json"))
  ? ["ci", "--no-audit", "--no-fund"]
  : ["install", "--no-audit", "--no-fund"];
if (runNpm(npmArgs, FRONTEND) !== 0) fail("npm install failed. Check your network or proxy settings.");

console.log("\n✓ Setup complete. Start the app with: npm run dev");
