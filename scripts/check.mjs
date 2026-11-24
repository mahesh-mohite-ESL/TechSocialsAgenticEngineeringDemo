// npm run check: confirm this laptop is ready for the workshop.
import { existsSync } from "node:fs";
import path from "node:path";
import {
  BACKEND,
  FRONTEND,
  IS_WINDOWS,
  MIN_NODE,
  MIN_PYTHON,
  VENV_PYTHON,
  capture,
  versionAtLeast,
} from "./lib.mjs";

const results = [];
function check(label, ok, fix) {
  results.push(ok);
  console.log(`${ok ? "✓" : "✗"} ${label}${ok || !fix ? "" : `\n    → ${fix}`}`);
}

check(
  `Node.js ${process.versions.node} (needs ${MIN_NODE.join(".")}+)`,
  versionAtLeast(process.versions.node, MIN_NODE),
  "Install Node.js 22 LTS or newer",
);

const git = capture("git", ["--version"]);
check(git ?? "Git", git !== null, "Install Git");

const claude = capture("claude", ["--version"], { shell: IS_WINDOWS });
check(
  claude ? `Claude Code ${claude.split(/\s/)[0]}` : "Claude Code",
  claude !== null,
  "Install Claude Code and sign in (run `claude`, then /status)",
);

const venvVersion = existsSync(VENV_PYTHON)
  ? capture(VENV_PYTHON, ["-c", "import sys; print('%d.%d.%d' % sys.version_info[:3])"])
  : null;
check(
  venvVersion ? `Python ${venvVersion} in backend/.venv` : "Python virtual environment",
  venvVersion !== null && versionAtLeast(venvVersion, MIN_PYTHON),
  "Run npm run setup",
);

check(
  "Frontend packages installed",
  existsSync(path.join(FRONTEND, "node_modules")),
  "Run npm run setup",
);
check("Demo data loaded", existsSync(path.join(BACKEND, "data", "voltshop.db")), "Run npm run setup");

const branch = capture("git", ["rev-parse", "--abbrev-ref", "HEAD"]);
console.log(`  Current branch: ${branch ?? "unknown"}`);

if (results.every(Boolean)) {
  console.log("\n✓ Ready. Start the app with: npm run dev");
} else {
  console.log("\n✗ Fix the items above, then run npm run check again.");
  process.exit(1);
}
