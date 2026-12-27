#!/usr/bin/env node
/**
 * Run a command with the app env resolved the same way for dev, build and
 * preview: `.grok/app-env.json` (if present) under the real process env
 * (real env wins). scripts/check-auth-invariant.mjs imports the resolvers
 * below; scripts/app-env-plugin.mjs serves the same resolution in dev.
 * Restored 2026-12-26 (pre-361 blocker: the stub exported none of these,
 * so `npm run check:auth` could not even load).
 */
import { spawn } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export function projectRoot() {
  return resolve(dirname(fileURLToPath(import.meta.url)), "..");
}

/** `.grok/app-env.json` as a flat string record; {} when absent/unreadable. */
export function readAppEnv(root = projectRoot()) {
  const file = join(root, ".grok", "app-env.json");
  if (!existsSync(file)) return {};
  try {
    const parsed = JSON.parse(readFileSync(file, "utf8"));
    if (!parsed || typeof parsed !== "object") return {};
    return Object.fromEntries(
      Object.entries(parsed).filter(([, v]) => typeof v === "string" || typeof v === "number" || typeof v === "boolean")
        .map(([k, v]) => [k, String(v)]),
    );
  } catch {
    return {};
  }
}

/** File env under process env; undefined process values never erase file values. */
export function mergeAppEnv(fileEnv = {}, processEnv = process.env) {
  const out = { ...fileEnv };
  for (const [k, v] of Object.entries(processEnv ?? {})) if (v !== undefined) out[k] = v;
  return out;
}

export function isMainModule(metaUrl) {
  return Boolean(process.argv[1]) && metaUrl === pathToFileURL(resolve(process.argv[1])).href;
}

if (isMainModule(import.meta.url)) {
  const [cmd, ...args] = process.argv.slice(2);
  if (!cmd) {
    console.error("usage: with-app-env.mjs <cmd> [args]");
    process.exit(2);
  }
  const env = {
    NODE_ENV: process.env.NODE_ENV ?? "production",
    ...mergeAppEnv(readAppEnv(), process.env),
    PATH: `${process.cwd()}/node_modules/.bin:${process.env.PATH}`,
  };
  const child = spawn(cmd, args, { stdio: "inherit", env, shell: process.platform === "win32" });
  child.on("exit", (code) => process.exit(code ?? 1));
}
