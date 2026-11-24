// npm run lint: Ruff for the backend, TypeScript and Prettier checks for the frontend.
import { BACKEND, FRONTEND, VENV_PYTHON, requireSetup, run, runNpm, step } from "./lib.mjs";

requireSetup();

const checks = [
  ["ruff check", () => run(VENV_PYTHON, ["-m", "ruff", "check", "."], { cwd: BACKEND })],
  ["ruff format", () => run(VENV_PYTHON, ["-m", "ruff", "format", "--check", "."], { cwd: BACKEND })],
  ["typecheck", () => runNpm(["run", "typecheck"], FRONTEND)],
  ["prettier", () => runNpm(["run", "format:check"], FRONTEND)],
];

const failed = [];
for (const [name, check] of checks) {
  step(name);
  if (check() !== 0) failed.push(name);
}
if (failed.length > 0) {
  console.error(`\n✗ Failed: ${failed.join(", ")}`);
  process.exit(1);
}
console.log("\n✓ Lint and type checks passed");
