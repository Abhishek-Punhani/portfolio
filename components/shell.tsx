"use client";
// A working terminal. Look based on Magic UI's Terminal; the commands are in lib/shell.ts.
import { useEffect, useRef, useState } from "react";
import { run } from "@/lib/shell";

type Line = { in?: string; out: string };
const tries = ["help", "cat skills.txt | grep c | wc", "set coffee 1", "incr coffee", "git log", "cat projects.txt"];

export function Shell() {
  const [log, setLog] = useState<Line[]>([{ in: "cat about.txt", out: run("cat about.txt") }]);
  const [val, setVal] = useState("");
  const past = useRef<string[]>([]), at = useRef(0);
  const body = useRef<HTMLDivElement>(null), input = useRef<HTMLInputElement>(null);

  useEffect(() => { body.current!.scrollTop = body.current!.scrollHeight; }, [log]);

  const exec = (line: string) => {
    const s = line.trim();
    setVal("");
    if (!s) return;
    past.current.push(s); at.current = past.current.length;
    if (s === "clear") return setLog([]);
    const out = run(s);
    setLog((l) => [...l, { in: s, out }].slice(-60));
  };
  const key = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
    e.preventDefault();
    at.current = Math.max(0, Math.min(past.current.length, at.current + (e.key === "ArrowUp" ? -1 : 1)));
    setVal(past.current[at.current] ?? "");
  };

  return (
    <div>
      <div className="overflow-hidden rounded-xl border border-line bg-black font-mono text-[14px] leading-relaxed text-[#e8ecf6] sm:text-[15px]"
        onClick={() => { if (!getSelection()?.toString()) input.current?.focus({ preventScroll: true }); }}>
        <div ref={body} className="h-[340px] overflow-y-auto p-5 sm:p-6" role="log" aria-label="Terminal output" tabIndex={0}>
          {log.map((l, i) => (
            <div key={i} className="mb-3">
              {l.in && <p><b className="font-normal text-[#f0bf5a]">$ </b>{l.in}</p>}
              <pre className="whitespace-pre-wrap font-mono text-[#aeb8d0] [overflow-wrap:anywhere]">{l.out}</pre>
            </div>
          ))}
        </div>
        <form className="flex items-center border-t border-white/10 px-5 sm:px-6" onSubmit={(e) => { e.preventDefault(); exec(val); }}>
          <label htmlFor="cmd" className="text-[#f0bf5a]">$</label>
          <input id="cmd" ref={input} value={val} onChange={(e) => setVal(e.target.value)} onKeyDown={key} aria-label="Type a command" placeholder="Type a command"
            autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false}
            className="h-14 w-full bg-transparent pl-3 text-[16px] text-inherit outline-none placeholder:text-[#8791ab]" />
        </form>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {tries.map((t) => (
          <button key={t} onClick={() => exec(t)} className="border-2 border-line px-3 py-1.5 font-mono text-[14px] transition-colors hover:border-gold">{t}</button>
        ))}
      </div>
    </div>
  );
}
