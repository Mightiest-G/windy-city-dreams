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
  if (typeof location !== "undefined") {
    const q = new URLSearchParams(location.search);
    // ?webgl=0 forces the fallback (QA); ?text=1 is the player-facing
    // screen-reader / low-power switch with the same text mode.
    if (q.get("webgl") === "0" || q.get("text") === "1") return false;
  }
  return webglOk ?? true;
}

/** `?softgl=0|1` forces the path (QA: lets a SwiftShader box preview the GPU lighting, and vice versa). */
function forced(): boolean | null {
  if (typeof location === "undefined") return null;
  const v = new URLSearchParams(location.search).get("softgl");
  return v === "1" ? true : v === "0" ? false : null;
}

const probedSoft = probe();
export const SOFT_GL = forced() ?? probedSoft;
