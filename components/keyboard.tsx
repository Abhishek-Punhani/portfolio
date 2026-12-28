"use client";
// My tools as a 3D keyboard. Hover, tap, or press the first letter of a tool. Idea from nareshkhatri.dev.
import dynamic from "next/dynamic";
import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { reduced } from "@/lib/bus";
import { keys } from "@/lib/keys";

const Keyboard3D = dynamic(() => import("./keyboard-3d"), { ssr: false });
class Guard extends Component<{ children: ReactNode }, { bad: boolean }> {
  state = { bad: false };
  static getDerivedStateFromError() { return { bad: true }; }
  render() { return this.state.bad ? null : this.props.children; }
}

export function Keyboard() {
  const ref = useRef<HTMLDivElement>(null);
  const down = useRef<number[]>(keys.map(() => 0));
  const now = useRef(0);
  const [at, setAt] = useState(0);
  const [mode, setMode] = useState<{ wide: boolean } | null>(null);
  const [near, setNear] = useState(false);
  const [seen, setSeen] = useState(false);

  const pick = useCallback((i: number) => { down.current[i] = 0.14; now.current = i; setAt(i); }, []);

  useEffect(() => {
    let ok = !reduced();
    if (ok) try { ok = !!document.createElement("canvas").getContext("webgl2"); } catch { ok = false; }
    if (!ok) return;
    const mq = matchMedia("(min-width: 768px)"), set = () => setMode({ wide: mq.matches });
    set(); mq.addEventListener("change", set);
    const io = new IntersectionObserver(([e]) => { setSeen(e.isIntersecting); if (e.isIntersecting) setNear(true); }, { rootMargin: "200px" });
    io.observe(ref.current!);
    return () => { mq.removeEventListener("change", set); io.disconnect(); };
  }, []);

  useEffect(() => {
    if (!seen) return;
    const key = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.key.length !== 1 || (e.target as HTMLElement).closest("input, textarea, select")) return;
      // the next tool that starts with this letter
      const c = e.key.toLowerCase(), n = keys.length;
      for (let s = 1; s <= n; s++) { const i = (now.current + s) % n; if (keys[i].name[0].toLowerCase() === c) return pick(i); }
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [seen, pick]);

  return (
    <div ref={ref}>
      {mode && (
        <Guard>
          <div aria-hidden className="h-[560px] md:h-[440px]">{near && <Keyboard3D seen={seen} wide={mode.wide} at={at} pick={pick} down={down} />}</div>
          <div className="mx-auto min-h-[7.5rem] max-w-xl text-center">
            <p className="font-display text-3xl font-semibold text-gold">{keys[at].name}</p>
            <p className="mt-1 text-lg">{keys[at].used}</p>
            <p className="mt-2 hidden text-dim md:block">Press a letter on your own keyboard.</p>
          </div>
        </Guard>
      )}
    </div>
  );
}
