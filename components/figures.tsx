"use client";
// The live pictures on the project cards.
import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { AnimatePresence, motion, useInView } from "motion/react";
import { AnimatedBeam } from "@/components/ui/animated-beam";
import { reduced } from "@/lib/bus";

// Counts up while the element is on screen
function useTicks(ref: RefObject<Element | null>, ms: number, rest: number) {
  const seen = useInView(ref, { amount: 0.3 });
  const [n, setN] = useState(0);
  useEffect(() => {
    if (reduced()) return setN(rest); // one still frame
    if (!seen) return;
    const t = setInterval(() => setN((x) => x + 1), ms);
    return () => clearInterval(t);
  }, [seen, ms, rest]);
  return n;
}

/* Lyric Captions: the island that hangs from the top of the screen */
const song = [
  { hi: "kaagaz ki naav chali", en: "the paper boat set off" },
  { hi: "baarish mein sheher chamakta hai", en: "the city shines in the rain" },
];
function LyricIsland() {
  const ref = useRef<HTMLDivElement>(null);
  const n = useTicks(ref, 420, 2);
  const len = song.map((l) => l.hi.split(" ").length + 3), all = len[0] + len[1];
  const at = (n % (all + 5)); // the last five beats show the small, closed island
  const small = at >= all, li = at < len[0] ? 0 : 1, lit = (li ? at - len[0] : at) + 1;
  const secs = 83 + Math.floor(n * 0.42);
  const spring = { type: "spring" as const, stiffness: 400, damping: 30 };
  return (
    <div ref={ref} aria-hidden className="flex aspect-[1200/630] items-start justify-center bg-[linear-gradient(100deg,#3b2a63,#87406a_55%,#c96f55)]">
      <motion.div layout transition={spring} style={{ borderBottomLeftRadius: 22, borderBottomRightRadius: 22 }}
        className={`overflow-hidden bg-black text-white ${small ? "w-[46%]" : "w-[82%]"}`}>
        <motion.div layout="position" className="flex items-center justify-between px-[7%] pt-3 pb-2 text-[13px] font-semibold tabular-nums">
          <span className="flex h-4 items-center gap-[3px]">
            {[0.5, 1, 0.7, 0.9].map((s, i) => <i key={i} className="eq block h-4 w-[3px] rounded-full bg-[#ffd94f]" style={{ animationDelay: `${-i * 0.23}s`, animationDuration: `${0.7 + s * 0.4}s` }} />)}
          </span>
          <span>{Math.floor(secs / 60) % 4}:{String(secs % 60).padStart(2, "0")}</span>
        </motion.div>
        <AnimatePresence mode="popLayout" initial={false}>
          {!small && (
            <motion.div key={li} layout="position" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="px-3 pb-5 text-center">
              <p className="text-[13px] text-white/75">Paper Boats, The Invented Band</p>
              <p className="mt-1.5 text-[clamp(1rem,1.5vw,1.3rem)] leading-tight font-bold">
                {song[li].hi.split(" ").map((w, i) => <span key={i} className={`transition-colors duration-300 ${i < lit ? "text-[#ffd94f]" : ""}`}>{w} </span>)}
              </p>
              <p className="mt-1 text-[14px] font-semibold">{song[li].en}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

/* AgentInvest: the data path, with Magic UI's Animated Beam as the live signal */
function Node({ r, at, children }: { r: RefObject<HTMLDivElement | null>; at: string; children: string }) {
  return <div ref={r} className={`absolute z-10 rounded-md border-2 border-gold bg-ground px-2.5 py-1.5 text-[14px] leading-tight ${at}`}>{children}</div>;
}
function Pipeline() {
  const box = useRef<HTMLDivElement>(null);
  const a = useRef<HTMLDivElement>(null), b = useRef<HTMLDivElement>(null), k = useRef<HTMLDivElement>(null);
  const q = useRef<HTMLDivElement>(null), r = useRef<HTMLDivElement>(null);
  const seen = useInView(box, { once: true, amount: 0.6 });
  const beam = { containerRef: box, pathColor: "var(--line)", pathOpacity: 1, pathWidth: 3, gradientStartColor: "var(--gold)", gradientStopColor: "var(--chalk)", duration: 2.2 };
  return (
    <div className="bg-sheet p-4 sm:p-5">
      <div ref={box} className="relative h-44">
        <Node r={a} at="top-0 left-0">Filings</Node><Node r={b} at="top-[68px] left-0">Prices</Node>
        <Node r={k} at="top-[34px] left-[44%]">Kafka</Node><Node r={q} at="top-[100px] right-0">QuantStream</Node><Node r={r} at="bottom-0 left-0">Risk checks</Node>
        <AnimatedBeam {...beam} fromRef={a} toRef={k} curvature={-14} />
        <AnimatedBeam {...beam} fromRef={b} toRef={k} curvature={14} delay={0.4} />
        <AnimatedBeam {...beam} fromRef={k} toRef={q} delay={0.8} />
        <AnimatedBeam {...beam} fromRef={q} toRef={r} delay={1.2} curvature={-14} reverse />
      </div>
      <p className="mt-4 text-[15px] text-dim">LLM reasoning tokens per industry</p>
      {([["Before", 100, "~500K"], ["After", 20, "~100K"]] as const).map(([l, w, n]) => (
        <div key={l} className="mt-1.5 grid grid-cols-[3.4rem_1fr_3.4rem] items-center gap-3 text-[15px]">
          <span>{l}</span>
          <motion.i className="block h-2.5 origin-left rounded-sm" style={{ width: `${w}%`, background: w < 100 ? "var(--gold)" : "#6b7080" }}
            initial={{ scaleX: 0 }} animate={{ scaleX: seen ? 1 : 0 }} transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }} />
          <span className="text-right tabular-nums">{n}</span>
        </div>
      ))}
    </div>
  );
}

/* GeoNLI: ask for something in words, see it outlined */
const asks = [
  { q: "runway", box: [[300, 40, 250, 74]] },
  { q: "ships", box: [[62, 92, 54, 28], [118, 178, 64, 30], [40, 250, 50, 28]] },
  { q: "storage tanks", box: [[316, 212, 150, 92]] },
];
function Grounding() {
  const [on, setOn] = useState(1);
  return (
    <div className="bg-sheet p-4 sm:p-5">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Find in the picture">
        {asks.map((a, i) => (
          <button key={a.q} onClick={() => setOn(i)} aria-pressed={on === i}
            className={`rounded-md border-2 px-2.5 py-1.5 text-[15px] transition-colors ${on === i ? "border-gold bg-gold text-ink" : "border-line hover:border-gold"}`}>Find {a.q}</button>
        ))}
      </div>
      <svg viewBox="0 0 600 340" className="mt-4 block w-full rounded-md" role="img" aria-label={`Drawn satellite scene with the ${asks[on].q} outlined`}>
        <rect width="600" height="340" fill="#2c3038" />
        <path d="M0 0H210L190 60 232 120 205 190 240 250 215 340H0Z" fill="#1d2f7a" />
        <g stroke="#7f8696" strokeWidth="2" opacity=".6" fill="none">
          <path d="M210 0 190 60 232 120 205 190 240 250 215 340M232 120H272V340M272 176H600M520 176V340M205 190H160V206M226 224H150" />
        </g>
        <g fill="#a9adb8">
          <rect x="310" y="52" width="230" height="50" opacity=".55" />
          <path d="M66 106 78 98H112V114H78ZM122 193 136 184H178V202H136ZM44 264 56 256H86V272H56Z" />
          {[340, 390, 440].map((x) => [234, 282].map((y) => <circle key={x + "-" + y} cx={x} cy={y} r="17" />))}
          <g opacity=".6"><rect x="536" y="196" width="44" height="30" /><rect x="536" y="240" width="44" height="58" /><rect x="290" y="130" width="60" height="28" /><rect x="364" y="130" width="34" height="28" /></g>
        </g>
        <path d="M322 77H530" stroke="#1b1d22" strokeWidth="3" strokeDasharray="16 12" />
        {asks[on].box.map(([x, y, w, h], i) => (
          <motion.rect key={`${on}-${i}`} x={x} y={y} width={w} height={h} fill="var(--gold)" fillOpacity=".18" stroke="var(--gold)" strokeWidth="4"
            initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }} transition={{ duration: 0.55, delay: i * 0.12, ease: "easeOut" }} />
        ))}
      </svg>
      <p className="mt-3 text-[15px] text-dim">A drawing of the idea, not model output.</p>
    </div>
  );
}

/* MetaBet: Plinko, 16 rows like the contract. The piles settle into a bell curve. */
function Plinko() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!, c = cv.getContext("2d")!, ROWS = 16;
    const bins = Array(ROWS + 1).fill(0);
    let balls: { turns: number[]; t: number }[] = [], raf = 0, seen = false, last = 0, wait = 0;
    const toss = () => Array.from({ length: ROWS }, () => (Math.random() < 0.5 ? 0 : 1));
    const land = (turns: number[]) => { bins[turns.reduce((a, b) => a + b, 0)]++; };
    for (let i = 0; i < 60; i++) land(toss());
    const paint = () => {
      const d = Math.min(2, devicePixelRatio), W = cv.clientWidth, H = cv.clientHeight;
      if (cv.width !== Math.round(W * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); }
      c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, W, H);
      const gap = Math.min(W / (ROWS + 3), 24), top = 16, dy = (H * 0.68 - top) / ROWS, px = (r: number, k: number) => W / 2 + (k - r / 2) * gap;
      c.fillStyle = "#8d92a0";
      for (let r = 1; r <= ROWS; r++) for (let k = 0; k <= r; k++) { c.beginPath(); c.arc(px(r, k), top + r * dy, 1.9, 0, 7); c.fill(); }
      const max = Math.max(...bins), room = H * 0.24;
      bins.forEach((b, k) => { const h = 3 + (b / max) * (room - 6); c.fillStyle = "#4a68ee"; c.fillRect(px(ROWS, k) - gap / 2 + 1.5, H - h, gap - 3, h); });
      c.fillStyle = "#f0b840";
      for (const b of balls) {
        const r = Math.min(ROWS - 1, Math.floor(b.t)), f = Math.min(1, b.t - r), k = b.turns.slice(0, r).reduce((x, y) => x + y, 0);
        const x = px(r, k) + (px(r + 1, k + b.turns[r]) - px(r, k)) * f, y = top + (r + f * f) * dy - Math.sin(f * Math.PI) * dy * 0.35 - 5;
        c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill();
      }
    };
    const loop = (t: number) => {
      const dt = Math.min(50, t - (last || t)); last = t; wait -= dt;
      if (wait <= 0) { balls.push({ turns: toss(), t: 0 }); wait = 420; }
      balls.forEach((b) => { b.t += dt / 130; });
      balls = balls.filter((b) => b.t < ROWS || (land(b.turns), false));
      paint();
      raf = seen ? requestAnimationFrame(loop) : 0;
    };
    const still = reduced();
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; last = 0; if (still) paint(); else if (seen && !raf) raf = requestAnimationFrame(loop); });
    io.observe(cv);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, []);
  return <canvas ref={ref} role="img" aria-label="Balls dropping through a Plinko board and piling up" className="block aspect-[1200/760] w-full bg-sheet" />;
}

/* Shravya: a chat that types, talks and rings */
function Chat() {
  const ref = useRef<HTMLDivElement>(null);
  const n = useTicks(ref, 1150, 4) % 8;
  const pop = { initial: { opacity: 0, y: 14, scale: 0.94 }, animate: { opacity: 1, y: 0, scale: 1 }, transition: { type: "spring" as const, stiffness: 320, damping: 24 } };
  const Me = ({ children }: { children: ReactNode }) => <motion.div layout {...pop} className="self-end rounded-2xl rounded-br-sm bg-cobalt px-4 py-2 text-white">{children}</motion.div>;
  const You = ({ children }: { children: ReactNode }) => <motion.div layout {...pop} className="self-start rounded-2xl rounded-bl-sm bg-line px-4 py-2">{children}</motion.div>;
  return (
    <div ref={ref} aria-hidden className="relative flex aspect-[1200/760] flex-col justify-end gap-2.5 overflow-hidden bg-sheet p-5 text-[15px]">
      <Me>You around?</Me>
      {n === 1 && <You><span className="flex h-6 items-center gap-1.5">{[0, 1, 2].map((i) => <i key={i} className="typing block size-2 rounded-full bg-chalk" style={{ animationDelay: `${i * 0.15}s` }} />)}</span></You>}
      {n >= 2 && <You>Always. Send it over</You>}
      {n >= 3 && <Me><span className="flex h-6 items-center gap-[3px]">{[7, 13, 20, 10, 16, 22, 12, 6, 15, 21, 9, 14, 7].map((h, i) => <i key={i} className="block w-[3px] rounded-full bg-white" style={{ height: h }} />)}<span className="ml-2">0:07</span></span></Me>}
      <AnimatePresence>
        {n >= 5 && (
          <motion.div initial={{ y: -90 }} animate={{ y: 0 }} exit={{ y: -90 }} transition={{ type: "spring", stiffness: 300, damping: 26 }} className="absolute inset-x-4 top-4 flex items-center justify-between rounded-2xl bg-black py-3 pr-3 pl-5">
            <span>{n >= 7 ? "Connected" : "Incoming video call"}</span>
            <span className="flex gap-2"><i className="block size-8 rounded-full bg-[#e2483d]" />{n < 7 && <i className="ring-call block size-8 rounded-full bg-[#35b56a]" />}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* Ghar: a video call in which the room changes as you talk. The three pictures are from Ghar's demo. */
const rooms = ["Can this corner feel warmer?", "Try a cane chair.", "Here it is on a monsoon evening."];
function RoomCall() {
  const ref = useRef<HTMLDivElement>(null);
  const n = useTicks(ref, 2800, 2), at = n % 3;
  return (
    <div ref={ref} aria-hidden className="relative aspect-[1200/630] overflow-hidden bg-sheet">
      {rooms.map((_, i) => (
        <motion.img key={i} src={`/work/ghar-${i + 1}.jpg`} alt="" initial={false} animate={{ clipPath: i <= at ? "inset(0 0% 0 0)" : "inset(0 100% 0 0)" }}
          transition={{ duration: at === 0 ? 0 : 1.1, ease: [0.65, 0, 0.35, 1] }} className="absolute inset-0 size-full object-cover" />
      ))}
      <span className="absolute top-3 left-3 flex items-center gap-2 rounded-full bg-black/80 px-3 py-1 text-[13px] text-white"><i className="ring-call block size-2 rounded-full bg-[#35b56a]" />Live</span>
      <motion.p key={n} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "spring", stiffness: 320, damping: 26 }}
        className={`absolute bottom-3 max-w-[80%] rounded-2xl px-4 py-2 text-[15px] leading-snug ${at === 0 ? "right-3 rounded-br-sm bg-cobalt text-white" : "left-3 rounded-bl-sm bg-black/85 text-white"}`}>{rooms[at]}</motion.p>
    </div>
  );
}

/* FPGA classifier: every dot is one frame. All 470 light up in one real second. */
function Frames() {
  const ref = useRef<HTMLCanvasElement>(null), out = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const cv = ref.current!, c = cv.getContext("2d")!, C = 47, R = 10, N = C * R;
    let raf = 0, seen = false, start = 0;
    const paint = (n: number) => {
      const d = Math.min(2, devicePixelRatio), W = cv.clientWidth, H = cv.clientHeight, s = W / C;
      if (cv.width !== Math.round(W * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); }
      c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, W, H);
      for (let i = 0; i < N; i++) {
        const x = Math.floor(i / R), y = i % R;
        c.fillStyle = i >= n ? "#343842" : n < N && n - i < 30 ? "#f3f2ec" : "#f0b840";
        c.fillRect(x * s + s * 0.14, y * (H / R) + (H / R) * 0.14, s * 0.72, (H / R) * 0.72);
      }
      if (out.current) out.current.textContent = String(n);
    };
    const loop = (t: number) => {
      start ||= t;
      const p = (t - start) % 2400; // one second of frames, then a pause to read it
      paint(Math.min(N, Math.floor((p / 1000) * N)));
      raf = seen ? requestAnimationFrame(loop) : 0;
    };
    const still = reduced();
    const ro = new ResizeObserver(() => { if (still || !raf) paint(N); });
    ro.observe(cv);
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; start = 0; if (seen && !raf && !still) raf = requestAnimationFrame(loop); });
    io.observe(cv);
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); };
  }, []);
  return (
    <div className="flex aspect-[1200/630] flex-col justify-between bg-sheet p-4 sm:p-5">
      <p className="flex items-baseline gap-3"><span ref={out} className="min-w-[3ch] font-display text-5xl leading-none font-semibold tabular-nums">470</span><span className="text-dim">frames in one second</span></p>
      <canvas ref={ref} role="img" aria-label="470 dots, one for each frame, lighting up within one second" className="block h-[52%] w-full" />
    </div>
  );
}

export const figures = { frames: Frames, room: RoomCall, lyrics: LyricIsland, pipeline: Pipeline, grounding: Grounding, plinko: Plinko, chat: Chat };
export type FigureName = keyof typeof figures;
