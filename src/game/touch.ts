import { useEffect, useState } from "react";

/**
 * Touch sticks (Visual Mastery fix11 #1). The move and look sticks are for touch screens only. They used to
 * key off `(pointer: coarse), (max-width: 820px)` (left stick) or nothing at all (right stick), so a desktop
 * browser at any width got the right stick, and a narrow desktop window got both. Now: a coarse primary
 * pointer, or the first real touch on the page. Window width never counts.
 */
export const TOUCH_QUERY = "(pointer: coarse)";

export function wantsTouchSticks(coarse: boolean, touched: boolean): boolean {
  return coarse || touched;
}

let touchedOnce = false;
const listeners = new Set<() => void>();

/** Next touched state for a pointer (fix12 #4): a touch latches it, a mouse clears it, a pen keeps it. */
export function touchedAfter(prev: boolean, pointerType: string): boolean {
  if (pointerType === "touch") return true;
  if (pointerType === "mouse") return false;
  return prev;
}

function setTouched(next: boolean) {
  if (touchedOnce === next) return;
  touchedOnce = next;
  for (const l of listeners) l();
}

function markTouched() {
  if (touchedOnce) return;
  touchedOnce = true;
  for (const l of listeners) l();
}

/** True on touch devices, and on any device once it has been touched. */
export function useTouchSticks(): boolean {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const q = window.matchMedia(TOUCH_QUERY);
    const sync = () => setOn(wantsTouchSticks(q.matches, touchedOnce));
    const onPointer = (e: PointerEvent) => {
      // A mouse after a touch (hybrid laptop) hides the sticks again (fix12 #4).
      setTouched(touchedAfter(touchedOnce, e.pointerType));
    };
    sync();
    listeners.add(sync);
    q.addEventListener("change", sync);
    window.addEventListener("touchstart", markTouched, { passive: true, capture: true });
    window.addEventListener("pointerdown", onPointer, { passive: true, capture: true });
    return () => {
      listeners.delete(sync);
      q.removeEventListener("change", sync);
      window.removeEventListener("touchstart", markTouched, { capture: true });
      window.removeEventListener("pointerdown", onPointer, { capture: true });
    };
  }, []);
  return on;
}
