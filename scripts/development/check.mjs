// Every check that needs no browser: the same ones GitHub Actions runs.
import { api, run, venv, web } from "../shared.mjs";
const ok = run(venv, ["-m", "ruff", "check", "."], api) && run(venv, ["-m", "pytest", "-q"], api) && ["lint", "typecheck", "build"].every((s) => run("npm", ["run", s], web));
process.exit(ok ? 0 : 1);
