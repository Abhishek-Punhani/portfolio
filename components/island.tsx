"use client";
// Navigation as a dynamic island. Idea and spring values from cult-ui's Dynamic Island.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useScroll } from "motion/react";
import { experience, pinned, sections } from "@/lib/data";
import gh from "@/lib/github.json";

const spring = { type: "spring" as const, stiffness: 400, damping: 30 };

const wave = Array.from({ length: 9 }, (_, w) => Math.max(...gh.days.slice(-63 + w * 7, -63 + w * 7 + 7 || undefined).map((d) => d[2] as number)));
function Clock() {
  const [t, setT] = useState("");
  useEffect(() => {
    const tick = () => setT(new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Kolkata" }));
    tick(); const i = setInterval(tick, 5000); return () => clearInterval(i);
  }, []);
  return <span className="tabular-nums">{t} in India</span>;
}
// What the island shows in each section: a small moving picture and a line
const views: Record<string, { art: ReactNode; line: ReactNode }> = {
  Experience: { art: <i className="ring-call block size-2.5 rounded-full bg-[#35b56a]" />, line: `${experience[0].role} at ${experience[0].org}` },
  Work: { art: <span className="flex h-4 items-center gap-[3px]">{[0.5, 1, 0.7, 0.9].map((s, i) => <i key={i} className="eq block h-4 w-[3px] rounded-full bg-gold" style={{ animationDelay: `${-i * 0.23}s`, animationDuration: `${0.7 + s * 0.4}s` }} />)}</span>, line: `${pinned.length} projects` },
  GitHub: { art: <span className="flex h-4 items-end gap-[2px]">{wave.map((h, i) => <motion.i key={i} className="block w-[3px] rounded-[1px] bg-gold" initial={{ height: 2 }} animate={{ height: 3 + h * 3.2 }} transition={{ delay: 0.1 + i * 0.05, type: "spring", stiffness: 300, damping: 14 }} />)}</span>, line: `${gh.total} in a year` },
  Systems: { art: <span className="font-mono text-gold">$<i className="blink ml-1 inline-block h-4 w-2 translate-y-[3px] bg-gold" /></span>, line: "from scratch" },
  Tools: { art: <span className="flex gap-[3px]">{[0, 1, 2].map((i) => <i key={i} className="typing block size-3 rounded-[3px] bg-gold" style={{ animationDelay: `${i * 0.17}s` }} />)}</span>, line: "press a key" },
  Achievements: { art: <motion.svg viewBox="0 0 24 24" className="size-5 text-gold" fill="currentColor" animate={{ rotate: [0, 72], scale: [1, 1.15, 1] }} transition={{ duration: 1.2, repeat: Infinity, repeatDelay: 1.4 }}><path d="M12 2l3 6.6 7.1.8-5.3 4.8 1.5 7L12 17.6 5.700 21.200l1.500-7L1.900 9.400 9 8.600z" /></motion.svg>, line: "Codeforces Expert" },
  Contact: { art: <motion.span className="block origin-[70%_80%] text-lg" animate={{ rotate: [0, 18, -8, 18, -4, 0] }} transition={{ duration: 1.3, delay: 0.3, repeat: Infinity, repeatDelay: 2.4 }}>👋</motion.span>, line: <Clock /> },
};

export function Island() {
  const { scrollYProgress } = useScroll();
  const [hello, setHello] = useState(false);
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
    // says hello once, then shrinks
    const h = [setTimeout(() => setHello(true), 1100), setTimeout(() => setHello(false), 4200)];
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("island", onSay);
    addEventListener("pointerdown", onDown);
    addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t); h.forEach(clearTimeout);
      removeEventListener("scroll", onScroll); removeEventListener("island", onSay);
      removeEventListener("pointerdown", onDown); removeEventListener("keydown", onKey);
    };
  }, []);

  const v = here ? views[here] : undefined;
  const view = toast ? "toast" : open ? "open" : "idle";
  return (
    <nav ref={root} aria-label="Main" className="pointer-events-none fixed inset-x-0 top-4 z-50 flex justify-center px-4">
      <motion.div layout transition={spring} style={{ borderRadius: 24 }}
        className="pointer-events-auto relative overflow-hidden border border-white/20 bg-black text-white shadow-[0_8px_30px_rgb(0_0_0/.5)]">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div key={view + (view === "open" ? "" : toast ?? here ?? String(hello))} layout="position"
            initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.08 } }} transition={spring}>
            {view === "toast" && <p role="status" className="flex h-12 items-center gap-3 whitespace-nowrap px-5 text-[15px]">
              <svg aria-hidden viewBox="0 0 24 24" className="size-5 text-[#35b56a]" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><motion.path d="M4 13l5 5L20 6" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.35, delay: 0.15 }} /></svg>{toast}</p>}
            {view === "idle" && (
              <button onClick={() => setOpen(true)} aria-expanded={false} aria-label="Open menu"
                className="flex h-12 items-center gap-4 whitespace-nowrap pl-5 pr-4 text-[15px]">
                {v ? <><span aria-hidden className="grid min-w-4 place-items-center">{v.art}</span><span className="font-semibold">{here}</span><span className="text-white/65">{v.line}</span></>
                  : hello ? <><span aria-hidden className="text-lg">👋</span>Hi, nice to see you</> : "Abhishek Punhani"}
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
        <motion.i aria-hidden className="absolute inset-x-0 bottom-0 block h-[3px] origin-left bg-gold" style={{ scaleX: scrollYProgress }} />
      </motion.div>
    </nav>
  );
}
