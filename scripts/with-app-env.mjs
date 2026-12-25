// Restored: run command with app env defaults (no secrets; real env wins).
import { spawn } from "node:child_process";
const [cmd, ...args] = process.argv.slice(2);
if (!cmd) { console.error("usage: with-app-env.mjs <cmd> [args]"); process.exit(2); }
const env = { NODE_ENV: process.env.NODE_ENV ?? "production", ...process.env, PATH: `${process.cwd()}/node_modules/.bin:${process.env.PATH}` };
const child = spawn(cmd, args, { stdio: "inherit", env, shell: process.platform === "win32" });
child.on("exit", (code) => process.exit(code ?? 1));
