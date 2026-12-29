/**
 * Software-GL probe (SwiftShader / llvmpipe). Runs once in the browser; false on the server and on real GPUs.
 * On software GL the game drops antialias, shadow maps, the street point lights and hi-dpi rendering:
 * those dominate frame time there (and the GPU-stall/ReadPixels warnings in Chrome).
 */
let webglOk: boolean | null = null;
function probe(): boolean {
  if (typeof document === "undefined") return false;
  try {
    const c = document.createElement("canvas");
    const gl = (c.getContext("webgl2") ?? c.getContext("webgl")) as WebGLRenderingContext | null;
    webglOk = Boolean(gl);
    if (!gl) return false;
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const name = String(
      info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER),
    );
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return /swiftshader|llvmpipe|softpipe|software/i.test(name);
  } catch {
    webglOk = false;
    return false;
  }
}

/**
 * Playtest-4: is WebGL available at all? `?webgl=0` forces the text/screen-reader
 * fallback (QA + a way out for a broken GPU driver). Server renders assume yes;
 * the client probe above runs at module load in the browser.
 */
export function webglSupported(): boolean {
  return webglOffReason() === null;
}

/**
 * Why the 3D view is off (playtest-10): the banner used to claim "this
 * browser could not start WebGL" even when the player had deliberately
 * chosen ?text=1. "text" = player-chosen text mode, "forced" = ?webgl=0
 * QA switch, "unavailable" = the probe really failed.
 */
export function webglOffReason(): "text" | "forced" | "unavailable" | null {
  if (typeof location !== "undefined") {
    const q = new URLSearchParams(location.search);
    if (q.get("text") === "1") return "text";
    if (q.get("webgl") === "0") return "forced";
  }
  return (webglOk ?? true) ? null : "unavailable";
}

/** `?softgl=0|1` forces the path (QA: lets a SwiftShader box preview the GPU lighting, and vice versa). */
function forced(): boolean | null {
  if (typeof location === "undefined") return null;
  const v = new URLSearchParams(location.search).get("softgl");
  return v === "1" ? true : v === "0" ? false : null;
}

const probedSoft = probe();
export const SOFT_GL = forced() ?? probedSoft;
