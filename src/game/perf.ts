/**
 * Software-GL probe (SwiftShader / llvmpipe). Runs once in the browser; false on the server and on real GPUs.
 * On software GL the game drops antialias, shadow maps, the street point lights and hi-dpi rendering:
 * those dominate frame time there (and the GPU-stall/ReadPixels warnings in Chrome).
 */
function probe(): boolean {
  if (typeof document === "undefined") return false;
  try {
    const c = document.createElement("canvas");
    const gl = (c.getContext("webgl2") ?? c.getContext("webgl")) as WebGLRenderingContext | null;
    if (!gl) return false;
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const name = String(
      info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER),
    );
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return /swiftshader|llvmpipe|softpipe|software/i.test(name);
  } catch {
    return false;
  }
}

/** `?softgl=0|1` forces the path (QA: lets a SwiftShader box preview the GPU lighting, and vice versa). */
function forced(): boolean | null {
  if (typeof location === "undefined") return null;
  const v = new URLSearchParams(location.search).get("softgl");
  return v === "1" ? true : v === "0" ? false : null;
}

export const SOFT_GL = forced() ?? probe();
