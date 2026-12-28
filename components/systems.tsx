"use client";
// The things rebuilt from scratch, each with a small working picture.
import { useEffect, useRef, useState } from "react";
import { useInView } from "motion/react";
import { AnimatedBeam } from "@/components/ui/animated-beam";
import { reduced } from "@/lib/bus";

/* ownmail: the replies are the ones the server gives. "them" is the sender, "us" is ownmail. */
type Line = ["them" | "us", string];
const hello = (who: string): Line[] => [["us", "220 mail.example.com ESMTP"], ["them", `EHLO ${who}`], ["us", "250 mail.example.com"]];
const upToData = (from: string): Line[] => [...hello(from), ["them", `MAIL FROM:<hi@${from}>`], ["us", "250 2.1.0 OK"], ["them", "RCPT TO:<me@example.com>"], ["us", "250 2.1.5 OK"], ["them", "DATA"], ["us", "354 Go ahead, end with a line that holds only a dot"]];
const mails: { name: string; lines: Line[]; ends: string; good: boolean }[] = [
  { name: "A real one", good: true, lines: [...upToData("friend.example"), ["them", "."], ["us", "250 2.0.0 Safely stored as 7f3a"]], ends: "Sender proven. Locked in the vault, so a stolen disk can't read it." },
  { name: "A forged bank", good: false, lines: [...upToData("bank.example"), ["them", "."], ["us", "250 2.0.0 Safely stored as 7f3b"]], ends: "Stored, but marked suspicious. The bank says its real mail passes this check, and this one didn't." },
  { name: "A free ride", good: false, lines: [...hello("stranger.example"), ["them", "MAIL FROM:<hi@stranger.example>"], ["us", "250 2.1.0 OK"], ["them", "RCPT TO:<ann@elsewhere.example>"], ["us", "550 5.7.1 We do not deliver for that domain"]], ends: "Refused. It won't carry mail between strangers." },
  { name: "A smuggler", good: false, lines: [...upToData("sneaky.example"), ["them", "hi\\n.\\nMAIL FROM:<boss@example.com>"], ["us", "554 5.5.2 Lines must end with CR LF"]], ends: "Hung up. A second mail was hidden inside the first." },
];

export function MailTalk() {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.4 });
  const [pick, setPick] = useState(0);
  const [n, setN] = useState(0);
  const m = mails[pick], done = n > m.lines.length;
  useEffect(() => {
    if (!seen || done) return;
    const t = setTimeout(() => setN(reduced() ? 99 : n + 1), n ? 330 : 0);
    return () => clearTimeout(t);
  }, [seen, n, done]);
  return (
    <div ref={ref}>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Send ownmail a message">
        {mails.map((x, i) => (
          <button key={x.name} aria-pressed={pick === i} onClick={() => { setPick(i); setN(0); }}
            className={`rounded-md border-2 px-3 py-1.5 transition-colors ${pick === i ? "border-gold bg-gold text-ink" : "border-line hover:border-gold"}`}>{x.name}</button>
        ))}
      </div>
      <div className="mt-4 min-h-[475px] rounded-2xl bg-black p-4 font-mono text-[13px] leading-snug sm:min-h-[440px] sm:p-6 sm:text-[14px]">
        {m.lines.slice(0, n).map(([who, text], i) => (
          <p key={`${pick}-${i}`} className={`say mt-1.5 w-fit max-w-[92%] rounded-md px-2.5 py-1 [overflow-wrap:anywhere] ${who === "us" ? "ml-auto bg-cobalt text-white" : "bg-sheet text-chalk"}`}>{text}</p>
        ))}
      </div>
      <p aria-live="polite" className={`mt-4 min-h-[3.4em] text-lg ${m.good ? "text-chalk" : "text-gold"}`}>{done ? m.ends : ""}</p>
    </div>
  );
}

const bytes = (s: string) => new TextEncoder().encode(s);
const field = "mt-1.5 h-12 w-full rounded-md border-2 border-line bg-ground px-3 font-mono text-[16px] outline-none focus:border-gold";

/* redis-go: what you type, as it goes over the wire, then out to the followers */
export function RedisWire() {
  const [cmd, setCmd] = useState("SET coffee 1");
  const box = useRef<HTMLDivElement>(null), a = useRef<HTMLDivElement>(null), b = useRef<HTMLDivElement>(null), c = useRef<HTMLDivElement>(null);
  const w = cmd.trim().split(/\s+/).filter(Boolean);
  const wire = w.length ? [`*${w.length}`, ...w.flatMap((x) => [`$${bytes(x).length}`, x])] : [];
  const node = "relative z-10 rounded-md border-2 border-gold bg-ground px-3 py-2";
  const beam = { containerRef: box, fromRef: a, pathColor: "var(--line)", pathOpacity: 1, pathWidth: 3, gradientStartColor: "var(--gold)", gradientStopColor: "var(--chalk)", duration: 2.4 };
  return (
    <div className="rounded-2xl bg-sheet p-5 sm:p-6">
      <label className="text-dim">Type a command<input className={field} value={cmd} maxLength={48} onChange={(e) => setCmd(e.target.value)} spellCheck={false} autoCapitalize="off" autoComplete="off" /></label>
      <p className="mt-4 min-h-[5.6em] font-mono text-[15px] leading-relaxed [overflow-wrap:anywhere]" aria-label="The same command in RESP">
        {wire.map((x, i) => <span key={i}>{x}<span className="text-gold">\r\n</span></span>)}
      </p>
      <div ref={box} className="relative mt-5 flex items-center justify-between">
        <div ref={a} className={node}>Leader</div>
        <div className="grid gap-5"><div ref={b} className={node}>Follower</div><div ref={c} className={node}>Follower</div></div>
        <AnimatedBeam {...beam} toRef={b} curvature={16} />
        <AnimatedBeam {...beam} toRef={c} curvature={-16} delay={0.3} />
      </div>
    </div>
  );
}

/* git-cpp: a real blob hash, the same one `git hash-object` prints */
export function GitHash() {
  const [text, setText] = useState("hello");
  const [sha, setSha] = useState("");
  useEffect(() => {
    let live = true;
    const body = bytes(text), head = bytes(`blob ${body.length}\0`), all = new Uint8Array(head.length + body.length);
    all.set(head); all.set(body, head.length);
    crypto.subtle?.digest("SHA-1", all).then((d) => { if (live) setSha([...new Uint8Array(d)].map((x) => x.toString(16).padStart(2, "0")).join("")); });
    return () => { live = false; };
  }, [text]);
  return (
    <div className="rounded-2xl bg-sheet p-5 sm:p-6">
      <label className="text-dim">Type a file<input className={field} value={text} maxLength={48} onChange={(e) => setText(e.target.value)} spellCheck={false} autoCapitalize="off" autoComplete="off" /></label>
      <p className="mt-4 font-mono text-[15px] leading-relaxed [overflow-wrap:anywhere]">blob {bytes(text).length}<span className="text-gold">\0</span>{text}</p>
      <div aria-hidden className="mt-4 grid grid-cols-[repeat(20,minmax(0,1fr))] gap-[3px]">
        {[...sha].map((h, i) => { const v = parseInt(h, 16); return <i key={i} className="block aspect-square rounded-[2px] transition-colors duration-300" style={{ background: `color-mix(in srgb, var(--gold) ${8 + v * 6}%, var(--ground))` }} />; })}
      </div>
      <p className="mt-4 min-h-[3.2em] font-mono text-[15px] leading-relaxed [overflow-wrap:anywhere]">.git/objects/<span className="text-gold">{sha.slice(0, 2)}</span>/{sha.slice(2)}</p>
      <p className="mt-2 text-dim">Change one letter and the whole name changes.</p>
    </div>
  );
}
