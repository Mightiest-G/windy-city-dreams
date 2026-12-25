import { existsSync } from "node:fs";
export async function resolve(spec, ctx, next) {
  if (spec.startsWith("./") || spec.startsWith("../")) {
    for (const ext of [".ts", ".tsx", ".js", ".mjs"]) {
      const url = new URL(spec + ext, ctx.parentURL);
      if (existsSync(url)) return { url: url.href, shortCircuit: true };
    }
  }
  if (spec.startsWith("@/")) {
    for (const ext of [".ts", ".tsx", ".js"]) {
      const url = new URL("../src/" + spec.slice(2) + ext, import.meta.url);
      if (existsSync(url)) return { url: url.href, shortCircuit: true };
    }
  }
  return next(spec, ctx);
}
