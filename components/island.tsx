"use client";
// Navigation as a dynamic island. Idea and spring values from cult-ui's Dynamic Island.
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { sections } from "@/lib/data";

const spring = { type: "spring" as const, stiffness: 400, damping: 30 };

export function Island() {
  const [open, setOpen] = useState(false);
  const [here, setHere] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const onScroll = () => {
      let cur: string | null = null;
      for (const s of sections) {
        const el = document.getElementById(s.id);
        if (el && el.getBoundingClientRect().top < innerHeight * 0.45) cur = s.label;
      }
      if (innerHeight + scrollY > document.documentElement.scrollHeight - 80) cur = "Contact";
      setHere(cur);
    };
    let t: ReturnType<typeof setTimeout>;
    const onSay = (e: Event) => {
      setToast((e as CustomEvent).detail); setOpen(false);
      clearTimeout(t); t = setTimeout(() => setToast(null), 1900);
    };
    const onDown = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("island", onSay);
    addEventListener("pointerdown", onDown);
    addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      removeEventListener("scroll", onScroll); removeEventListener("island", onSay);
      removeEventListener("pointerdown", onDown); removeEventListener("keydown", onKey);
    };
  }, []);

  const view = toast ? "toast" : open ? "open" : "idle";
  return (
    <nav ref={root} aria-label="Main" className="pointer-events-none fixed inset-x-0 top-4 z-50 flex justify-center px-4">
      <motion.div layout transition={spring} style={{ borderRadius: 24 }}
        className="pointer-events-auto overflow-hidden border border-white/20 bg-black text-white shadow-[0_8px_30px_rgb(0_0_0/.5)]">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div key={view + (view === "open" ? "" : toast ?? here ?? "")} layout="position"
            initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.08 } }} transition={spring}>
            {view === "toast" && <p role="status" className="flex h-12 items-center whitespace-nowrap px-6 text-[15px]">{toast}</p>}
            {view === "idle" && (
              <button onClick={() => setOpen(true)} aria-expanded={false} aria-label="Open menu"
                className="flex h-12 items-center gap-4 whitespace-nowrap pl-5 pr-4 text-[15px]">
                {here ?? "Abhishek Punhani"}
                <span aria-hidden className="grid gap-[5px]">
                  <i className="block h-0.5 w-4 bg-[#f0bf5a]" /><i className="block h-0.5 w-4 bg-[#f0bf5a]" />
                </span>
              </button>
            )}
            {view === "open" && (
              <div className="w-[min(340px,calc(100vw-32px))] p-3">
                <ul className="grid grid-cols-2">
                  {sections.map((s) => (
                    <li key={s.id}>
                      <a href={`#${s.id}`} onClick={() => setOpen(false)}
                        className={`block rounded-xl px-4 py-2.5 hover:bg-white/10 ${here === s.label ? "text-[#f0bf5a]" : ""}`}>{s.label}</a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </nav>
  );
}
