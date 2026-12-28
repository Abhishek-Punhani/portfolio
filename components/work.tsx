"use client";
import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { notes, pinned, stickers, type Pinned } from "@/lib/data";
import { figures } from "./figures";
import { Glyph } from "./glyphs";

const paper = ["bg-gold text-ink", "bg-cobalt text-white", "bg-chalk text-ink"];
const tilt = [-5, 4, -2];

function Note({ i }: { i: number }) {
  return (
    <div className={`note relative grid h-52 w-64 place-items-center p-7 font-hand text-[1.7rem] leading-[1.25] font-bold ${paper[i]}`} style={{ rotate: `${tilt[i]}deg` }}>
      <i aria-hidden className="absolute -top-3 left-1/2 h-7 w-20 -translate-x-1/2 -rotate-3 bg-white/35" />
      <p>{notes[i]}</p>
    </div>
  );
}

// The top note peels off as the work scrolls past it
function Peel({ i, p }: { i: number; p: MotionValue<number> }) {
  const end = (i + 1) / notes.length, last = i === notes.length - 1;
  const at = [end - 0.09, end + 0.02];
  const y = useTransform(p, at, [0, last ? 0 : -260]);
  const rotate = useTransform(p, at, [0, last ? 0 : i % 2 ? 24 : -24]);
  const opacity = useTransform(p, at, [1, last ? 1 : 0]);
  return <motion.div className="absolute inset-0" style={{ y, rotate, opacity, zIndex: notes.length - i }}><Note i={i} /></motion.div>;
}

const sway = [-2.5, 2, 1.5, -2, -1.5, 2.5];
function Shot({ w, i }: { w: Pinned; i: number }) {
  const Live = w.figure && figures[w.figure];
  const frame = "block overflow-hidden rounded-2xl border-[7px] border-chalk bg-chalk transition-transform duration-300 ease-out group-hover:-translate-y-2";
  return (
    <motion.article initial={{ opacity: 0.001, y: 60, rotate: 0 }} whileInView={{ opacity: 1, y: 0, rotate: Live ? sway[i % 6] / 2 : sway[i % 6] }}
      viewport={{ once: true, amount: 0.15 }} transition={{ type: "spring", stiffness: 90, damping: 16 }} className="group" style={{ order: i }}>
      {Live ? <div className={frame}><Live /></div>
        : <a href={w.url} tabIndex={-1} aria-hidden data-cursor="Open" className={frame}><img src={w.image} alt="" loading="lazy" className="block aspect-[1200/630] w-full object-cover object-top" /></a>}
      <div className="mt-5 flex items-baseline justify-between gap-4 px-2">
        <h3 className="text-2xl">{w.url ? <a href={w.url} className="transition-colors hover:text-gold group-hover:text-gold">{w.name}</a> : w.name}</h3><span className="text-dim">{w.lang}</span>
      </div>
      <p className="mt-2 px-2 text-dim">{w.what}</p>
      {w.button && <a href={w.url} className="btn btn-solid mt-4 ml-2">{w.button}</a>}
    </motion.article>
  );
}

export function Drift() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.4", "end 0.75"] });
  const col = (odd: number) => pinned.map((w, i) => [w, i] as const).filter(([, i]) => i % 2 === odd);
  return (
    <div ref={ref} className="flex flex-col gap-14 lg:grid lg:gap-y-0 lg:grid-cols-[minmax(0,1fr)_256px_minmax(0,1fr)] lg:gap-x-8 min-[1400px]:-mx-6 min-[1400px]:gap-x-10">
      <div className="flex flex-col items-center max-sm:*:odd:self-start max-sm:*:even:self-end max-sm:*:not-first:-mt-10 sm:flex-row sm:justify-center sm:*:not-first:-ml-8 lg:hidden">{notes.map((_, i) => <Note key={i} i={i} />)}</div>
      <div className="contents content-start lg:grid lg:gap-28">{col(0).map(([w, i]) => <Shot key={w.name} w={w} i={i} />)}</div>
      <div className="hidden lg:order-none lg:block"><div className="sticky top-[calc(50vh-104px)] h-52">{notes.map((_, i) => <Peel key={i} i={i} p={scrollYProgress} />)}</div></div>
      <div className="contents content-start lg:mt-56 lg:grid lg:gap-28">{col(1).map(([w, i]) => <Shot key={w.name} w={w} i={i} />)}</div>
    </div>
  );
}

const lean = [-3, 2, -1.5, 3, -2, 1.5];
export function Mat() {
  const mat = useRef<HTMLUListElement>(null);
  const dragged = useRef(false);
  const [pile, setPile] = useState<string[]>([]); // last one touched sits on top
  const [fine, setFine] = useState(false);
  useEffect(() => setFine(matchMedia("(pointer: fine)").matches), []);
  return (
    <div className="relative rounded-[28px] border-2 border-chalk/70 bg-sheet p-5 sm:p-10">
      <div aria-hidden className="grid-paper absolute inset-3 rounded-[18px]" />
      <ul ref={mat} data-cursor="Drag" className="relative grid gap-5 sm:grid-cols-2 sm:gap-7 xl:grid-cols-3">
        {stickers.map((s, i) => (
          <motion.li key={s.name} drag={fine} dragConstraints={mat} dragElastic={0.12} dragMomentum={false} whileDrag={{ scale: 1.05 }}
            onDragStart={() => { dragged.current = true; setPile((p) => [...p.filter((n) => n !== s.name), s.name]); }} onDragEnd={() => setTimeout(() => { dragged.current = false; }, 50)}
            onClickCapture={(e) => { if (dragged.current) e.preventDefault(); }}
            style={{ rotate: lean[i], zIndex: pile.indexOf(s.name) + 1 }} className={`relative ${fine ? "cursor-grab active:cursor-grabbing" : ""}`}>
            <a href={s.url} draggable={false} className={`flex h-full gap-4 rounded-xl p-5 select-none ${i % 4 === 1 ? "bg-cobalt text-white" : i % 4 === 2 ? "bg-gold text-ink" : "bg-chalk text-ink"}`} style={{ ["--tile" as string]: "transparent" }}>
              <Glyph name={s.glyph} className="size-14 shrink-0" />
              <span className="min-w-0">
                <span className="block font-display text-xl leading-tight font-semibold [overflow-wrap:anywhere]">{s.name}</span>
                <span className="mt-1.5 block text-[15px] leading-snug">{s.what}</span>
                <span className="mt-2 block text-[15px] font-semibold">{s.lang}</span>
              </span>
            </a>
          </motion.li>
        ))}
      </ul>
      {fine && <p className="relative mt-8 text-right font-hand text-xl text-dim">Go on, drag them around.</p>}
    </div>
  );
}
