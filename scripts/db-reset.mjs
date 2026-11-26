// npm run db:reset: delete all data and load the demo data again.
import { BACKEND, VENV_PYTHON, requireSetup, run } from "./lib.mjs";

requireSetup();
process.exit(run(VENV_PYTHON, ["-m", "app.seed", "--reset"], { cwd: BACKEND }));
