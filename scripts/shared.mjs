import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const root = dirname(dirname(fileURLToPath(import.meta.url)));
export const win = process.platform === "win32";
export const api = join(root, "api"), web = join(root, "web");
/** Python inside the API's own environment. */
export const venv = join(api, ".venv", win ? "Scripts/python.exe" : "bin/python");
export const hasApi = () => existsSync(venv);
export const run = (cmd, args, cwd) => spawnSync(cmd, args, { cwd, stdio: "inherit", shell: win && cmd === "npm" }).status === 0;
/** First Python 3.12 or newer on this computer, or null. */
export const findPython = () => [["py", "-3"], ["python3"], ["python"]].find(([c, ...a]) => {
  const r = spawnSync(c, [...a, "-c", "import sys; print(sys.version_info >= (3, 12))"], { encoding: "utf8" });
  return r.status === 0 && r.stdout.trim() === "True";
}) ?? null;
