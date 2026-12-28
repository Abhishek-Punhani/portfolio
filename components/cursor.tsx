"use client";
// A ring that trails the mouse, stretches with speed and wraps around buttons. The real cursor stays.
// Put data-cursor="Drag" on anything to show a word in the ring. Idea from nareshkhatri.dev.
import { useEffect, useRef } from "react";
import { reduced } from "@/lib/bus";

export function Cursor() {
  const ring = useRef<HTMLDivElement>(null), word = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (reduced() || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const el = ring.current!, tag = word.current!;
    const m = { x: 0, y: 0 }, s = { x: 0, y: 0, w: 34, h: 34, r: 17 };
    let raf = 0, last = 0, on = false, press = 1, hit: Element | null = null;
    const loop = (t: number) => {
      const dt = Math.min(0.05, (t - (last || t - 16)) / 1000); last = t;
      const f = 1 - Math.exp(-16 * dt);
      if (hit && !hit.isConnected) hit = null;
      const btn = hit?.closest(".btn, button"), label = btn ? "" : hit?.closest<HTMLElement>("[data-cursor]")?.dataset.cursor ?? "";
      const link = !btn && !label && hit?.closest("a");
      const g = { x: m.x, y: m.y, w: 34, h: 34, r: 17 };
      if (btn) {
        const b = btn.getBoundingClientRect();
        // leans a little towards the mouse
        Object.assign(g, { x: b.x + b.width / 2 + (m.x - b.x - b.width / 2) * 0.08, y: b.y + b.height / 2 + (m.y - b.y - b.height / 2) * 0.12, w: b.width + 12, h: b.height + 12, r: Math.min((b.height + 12) / 2, (parseFloat(getComputedStyle(btn).borderTopLeftRadius) || 4) + 6) });
      } else if (label) Object.assign(g, { x: m.x + 44, y: m.y + 38, w: 70, h: 34 }); // sits beside the pointer, so it hides nothing
      else if (link) g.w = g.h = 52, g.r = 26;
      const vx = g.x - s.x, vy = g.y - s.y;
      let rest = Math.abs(vx) + Math.abs(vy);
      for (const k of ["x", "y", "w", "h", "r"] as const) { rest += Math.abs(g[k] - s[k]); s[k] += (g[k] - s[k]) * f; }
      const pull = btn || label ? 0 : Math.min(0.42, Math.hypot(vx, vy) / 260), a = Math.atan2(vy, vx);
      el.style.width = `${s.w}px`; el.style.height = `${s.h}px`; el.style.borderRadius = `${s.r}px`;
      el.style.transform = `translate(${s.x - s.w / 2}px, ${s.y - s.h / 2}px) rotate(${pull ? a : 0}rad) scale(${(1 + pull) * press}, ${(1 - pull * 0.6) * press})`;
      tag.style.transform = `rotate(${pull ? -a : 0}rad)`;
      if (tag.textContent !== label) tag.textContent = label;
      el.dataset.kind = label ? "word" : link ? "link" : "";
      raf = rest > 0.4 || (btn && on) ? requestAnimationFrame(loop) : ((last = 0), 0);
    };
    const wake = () => { if (!raf) raf = requestAnimationFrame(loop); };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      m.x = e.clientX; m.y = e.clientY; hit = e.target as Element;
      if (!on) { on = true; s.x = m.x; s.y = m.y; el.style.opacity = "1"; }
      wake();
    };
    const scroll = () => { if (on) { hit = document.elementFromPoint(m.x, m.y); wake(); } };
    const dn = () => { press = 0.82; wake(); }, up = () => { press = 1; wake(); setTimeout(wake, 30); };
    const out = () => { on = false; el.style.opacity = "0"; };
    addEventListener("pointermove", move); addEventListener("scroll", scroll, { passive: true });
    addEventListener("pointerdown", dn); addEventListener("pointerup", up); document.documentElement.addEventListener("pointerleave", out);
    return () => { cancelAnimationFrame(raf); removeEventListener("pointermove", move); removeEventListener("scroll", scroll);
      removeEventListener("pointerdown", dn); removeEventListener("pointerup", up); document.documentElement.removeEventListener("pointerleave", out); };
  }, []);
  return <div ref={ring} aria-hidden className="ring-cursor"><span ref={word} /></div>;
}
