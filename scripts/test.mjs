// npm test: run the backend tests (pytest) and the frontend tests (Vitest).
//   npm run test:backend   only pytest
//   npm run test:frontend  only Vitest
import { BACKEND, FRONTEND, VENV_PYTHON, requireSetup, run, runNpm, step } from "./lib.mjs";

requireSetup();

const which = process.argv[2] ?? "all";
const results = [];

if (which === "all" || which === "backend") {
  step("Backend tests (pytest)");
  results.push(["backend", run(VENV_PYTHON, ["-m", "pytest"], { cwd: BACKEND })]);
}
if (which === "all" || which === "frontend") {
  step("Frontend tests (Vitest)");
  results.push(["frontend", runNpm(["test"], FRONTEND)]);
}

const failed = results.filter(([, code]) => code !== 0).map(([name]) => name);
if (failed.length > 0) {
  console.error(`\n✗ Tests failed: ${failed.join(", ")}`);
  process.exit(1);
}
console.log("\n✓ All tests passed");
