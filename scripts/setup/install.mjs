// Runs after "npm install" in the project folder: installs the site, then the API with its own database.
import { copyFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { api, findPython, hasApi, run, venv, web } from "../shared.mjs";

if (process.env.VERCEL === "1") {
  console.log("Skipping local API setup during Vercel install.");
  process.exit(0);
}

const need = (ok, what) => { if (!ok) { console.error(`\nSetup stopped: ${what}`); process.exit(1); } };
need(run("npm", ["ci", "--no-audit", "--no-fund"], web), "the site packages did not install.");
if (!existsSync(join(web, ".env.local"))) copyFileSync(join(web, ".env.example"), join(web, ".env.local"));
const py = findPython();
if (!py && !hasApi()) {
  console.warn("\nPython 3.12 or newer was not found. The site will run, but quote requests need the API.\nInstall Python from https://www.python.org/downloads/ and run npm install again.");
} else {
  if (!hasApi()) need(run(py[0], [...py.slice(1), "-m", "venv", join(api, ".venv")], api), "the Python environment was not created.");
  need(run(venv, ["-m", "pip", "install", "-q", "--disable-pip-version-check", "-r", "requirements-dev.txt"], api), "the API packages did not install.");
  if (!existsSync(join(api, ".env"))) copyFileSync(join(api, ".env.example"), join(api, ".env"));
  need(run(venv, ["-m", "flask", "db", "upgrade"], api) && run(venv, ["-m", "flask", "seed"], api), "the local database was not prepared.");
}
console.log("\nReady. Start with: npm run dev   then open http://localhost:3005");
