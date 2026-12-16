// "dev" runs both apps for development. "start" runs the built site (npm run build first). Ctrl+C stops both.
import { spawn } from "node:child_process";
import { api, hasApi, venv, web } from "../shared.mjs";

const mode = process.argv[2] === "start" ? "start" : "dev";
const jobs = [];
const go = (cmd, args, cwd) => { const p = spawn(cmd, args, { cwd, stdio: "inherit" }); p.on("exit", (c) => stop(c ?? 0)); jobs.push(p); };
let stopping = false;
function stop(code) { if (stopping) return; stopping = true; jobs.forEach((p) => p.kill()); process.exitCode = code; }
process.on("SIGINT", () => stop(0)); process.on("SIGTERM", () => stop(0));

if (hasApi()) go(venv, ["-m", "flask", "run", "--port", "5005"], api); else console.warn("API not set up: quote requests will not send. Run npm install once Python 3.12 is installed.");
go(process.execPath, ["node_modules/next/dist/bin/next", mode, "-p", "3005"], web);
