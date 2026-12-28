"use client";
import { useState } from "react";
import { me, reasons } from "@/lib/data";
import { CopyEmail } from "./copy-email";

export function SayHi() {
  const [on, setOn] = useState<string[]>([]);
  const href = `mailto:${me.email}${on.length ? `?subject=${encodeURIComponent(on.join(", "))}` : ""}`;
  return (
    <div className="rounded-[28px] bg-chalk p-7 text-ink sm:p-12">
      <fieldset>
        <legend className="font-display text-2xl font-semibold sm:text-3xl">What brings you here?</legend>
        <ul className="mt-6">
          {reasons.map((r) => (
            <li key={r} className="border-t-2 border-dashed border-ink/25 last:border-b-2">
              <label className="flex cursor-pointer items-center gap-4 py-3.5 font-hand text-xl sm:text-2xl">
                <input type="checkbox" className="peer sr-only" checked={on.includes(r)} onChange={() => setOn((o) => (o.includes(r) ? o.filter((x) => x !== r) : [...o, r]))} />
                <svg viewBox="0 0 32 32" aria-hidden className="size-7 shrink-0 rounded text-cobalt peer-focus-visible:outline-3 peer-focus-visible:outline-cobalt [&>:last-child]:transition-[stroke-dashoffset] [&>:last-child]:duration-300 [&>:last-child]:[stroke-dasharray:1] [&>:last-child]:[stroke-dashoffset:1] peer-checked:[&>:last-child]:[stroke-dashoffset:0]" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 6 27 4 28 27 4 28Z" /><path pathLength="1" strokeWidth="4.5" d="M9 16 15 22 29 5" />
                </svg>
                {r}
              </label>
            </li>
          ))}
        </ul>
      </fieldset>
      <div className="mt-8 flex flex-wrap gap-3">
        <a href={href} className="btn border-cobalt bg-cobalt font-semibold text-white hover:border-ink hover:bg-ink">Write to me</a>
        <CopyEmail />
      </div>
    </div>
  );
}
