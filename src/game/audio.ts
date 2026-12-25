import { AMBIENT_LOOP } from "./story-packs";
import { assetUrl } from "./asset-url";
let ambientEl: HTMLAudioElement | null = null;
let ctx: AudioContext | null = null;
let timer = 0;
let kind: "off" | "street" | "dream" = "off";

export function unlockAudio() {
  if (typeof window === "undefined") return;
  if (!ctx) ctx = new AudioContext();
  if (ctx.state === "suspended") void ctx.resume();
}

export function setMusic(next: "off" | "street" | "dream") {
  kind = next;
  if (typeof window === "undefined") return;
  if (!ambientEl) { ambientEl = new Audio(assetUrl(AMBIENT_LOOP.file)); ambientEl.loop = AMBIENT_LOOP.loop; ambientEl.volume = 0.18; }
  if (next === "off") ambientEl.pause(); else void ambientEl.play().catch(() => {});
}

export function tickAudio(dt: number) {
  if (!ctx || kind === "off" || ctx.state !== "running") return;
  timer -= dt;
  if (timer > 0) return;
  timer = kind === "dream" ? 1.7 : 0.85;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const notes = kind === "dream" ? [98, 123, 146, 174] : [196, 220, 262, 294, 330];
  const freq = notes[Math.floor(Math.random() * notes.length)] ?? 220;
  osc.type = kind === "dream" ? "sine" : "triangle";
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, ctx.currentTime);
  gain.gain.linearRampToValueAtTime(kind === "dream" ? 0.028 : 0.018, ctx.currentTime + 0.35); // smooth ambient loop crossfade
  gain.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 1.4);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 1.45);
}
