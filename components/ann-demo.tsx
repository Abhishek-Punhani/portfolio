"use client";
// A small, real two-level nearest-neighbour search: pick the closest cells, then scan only those.
import { useEffect, useRef } from "react";
import { reduced } from "@/lib/bus";

const K = 16, N = 960, PROBE = 2, TOP = 8;
const CHALK = "#f3f2ec", DIM = "#8d92a0", GOLD = "#f0b840";

export function AnnDemo() {
  const ref = useRef<HTMLCanvasElement>(null);
  const out = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const cv = ref.current!, c = cv.getContext("2d")!;
    let seed = 11;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const gauss = () => (rnd() + rnd() + rnd() + rnd() - 2) / 2;
    const cent = Array.from({ length: K }, (_, i) => [((i % 4) + 0.5 + (rnd() - 0.5) * 0.55) / 4, (Math.floor(i / 4) + 0.5 + (rnd() - 0.5) * 0.55) / 4]);
    const pts = Array.from({ length: N }, () => {
      const g = cent[Math.floor(rnd() * K)];
      return [Math.min(0.985, Math.max(0.015, g[0] + gauss() * 0.16)), Math.min(0.98, Math.max(0.02, g[1] + gauss() * 0.18))];
    });
    let W = 0, H = 0, dpr = 1, raf = 0, seen = false, held = false, cell: number[] = [];
    const d2 = (a: number[], b: number[]) => ((a[0] - b[0]) * W) ** 2 + ((a[1] - b[1]) * H) ** 2;
    const still = reduced(), q = [0.62, 0.42];
    const dot = (p: number[], r: number) => { c.beginPath(); c.arc(p[0] * W, p[1] * H, r, 0, 7); c.fill(); };

    function draw() {
      if (!W) return;
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
      const probe = cent.map((g, i) => [d2(q, g), i]).sort((a, b) => a[0] - b[0]).slice(0, PROBE).map((x) => x[1]);
      const cand = pts.map((p, i) => [d2(q, p), i]).filter(([, i]) => probe.includes(cell[i])).sort((a, b) => a[0] - b[0]);
      pts.forEach((p, i) => {
        const on = probe.includes(cell[i]);
        c.fillStyle = on ? CHALK : DIM; c.globalAlpha = on ? 0.95 : 0.4; dot(p, on ? 2.1 : 1.6);
      });
      c.globalAlpha = 1; c.lineWidth = 1.5; c.strokeStyle = c.fillStyle = GOLD;
      for (const [, i] of cand.slice(0, TOP)) {
        c.beginPath(); c.moveTo(q[0] * W, q[1] * H); c.lineTo(pts[i][0] * W, pts[i][1] * H); c.stroke(); dot(pts[i], 4);
      }
      c.lineWidth = 2; c.strokeStyle = CHALK; c.beginPath(); c.arc(q[0] * W, q[1] * H, 9, 0, 7); c.stroke();
      if (out.current) out.current.textContent = `Compared ${cand.length} of ${N} points`;
    }
    const loop = (t: number) => {
      if (!held) { q[0] = 0.5 + 0.36 * Math.sin(t / 2900); q[1] = 0.5 + 0.34 * Math.sin(t / 2100 + 1); draw(); }
      raf = seen ? requestAnimationFrame(loop) : 0;
    };
    const move = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect(); held = true;
      q[0] = (e.clientX - r.left) / r.width; q[1] = (e.clientY - r.top) / r.height; draw();
    };
    const leave = () => { held = false; };
    const ro = new ResizeObserver(() => {
      dpr = Math.min(2, devicePixelRatio); W = cv.clientWidth; H = cv.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      cell = pts.map((p) => cent.reduce((b, g, i) => (d2(p, g) < d2(p, cent[b]) ? i : b), 0));
      draw();
    });
    ro.observe(cv);
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !raf && !still) raf = requestAnimationFrame(loop); });
    io.observe(cv);
    cv.addEventListener("pointermove", move); cv.addEventListener("pointerdown", move); cv.addEventListener("pointerleave", leave);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      cv.removeEventListener("pointermove", move); cv.removeEventListener("pointerdown", move); cv.removeEventListener("pointerleave", leave); };
  }, []);

  return (
    <figure>
      <canvas ref={ref} className="block h-[320px] w-full cursor-crosshair touch-pan-y rounded-2xl bg-sheet sm:h-[380px]" role="img"
        aria-label="A field of points. The query searches only the two nearest clusters and links to its eight nearest neighbours." />
      <figcaption className="mt-3 flex flex-wrap justify-between gap-x-6 gap-y-1 text-dim">
        <span>Move over the field. It searches the two nearest clusters and skips the rest.</span>
        <span ref={out} className="tabular-nums text-chalk" />
      </figcaption>
    </figure>
  );
}
