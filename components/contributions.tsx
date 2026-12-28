"use client";
import { useEffect, useRef, useState } from "react";
import { useInView } from "motion/react";
import data from "@/lib/github.json";

type Day = [string, number, number];
const days = data.days as Day[];
const C = 14, TOP = 22;
const pad = new Date(days[0][0] + "T00:00Z").getUTCDay();
const weeks = Math.ceil((days.length + pad) / 7);
const fmt = (d: string, o: Intl.DateTimeFormatOptions) => new Date(d + "T00:00Z").toLocaleDateString("en-GB", { ...o, timeZone: "UTC" });
const months = days.flatMap(([d], i) => (d.endsWith("-01") ? [{ x: Math.floor((i + pad) / 7), t: fmt(d, { month: "short" }) }] : []));
const best = days.reduce((a, b) => (b[1] > a[1] ? b : a));
const line = (d: Day) => `${d[1] || "No"} contribution${d[1] === 1 ? "" : "s"} on ${fmt(d[0], { day: "numeric", month: "long", year: "numeric" })}`;

export function Contributions() {
  const box = useRef<HTMLDivElement>(null);
  const seen = useInView(box, { once: true, amount: 0.3 });
  const [on, setOn] = useState<Day | null>(null);
  useEffect(() => { box.current!.scrollLeft = 1e4; }, []);
  return (
    <div>
      <div ref={box} className="overflow-x-auto pb-2" tabIndex={0} role="group" aria-label="Contribution calendar, scrolls sideways on small screens">
        <svg viewBox={`0 0 ${weeks * C} ${TOP + 7 * C}`} className="block w-full min-w-[760px]" role="img" aria-label={`${data.total} contributions in the last year`} onPointerLeave={() => setOn(null)}>
          {months.map((m) => <text key={m.x} x={m.x * C} y="11" fontSize="10.5" fill="var(--dim)">{m.t}</text>)}
          {days.map((d, i) => {
            const n = i + pad, w = Math.floor(n / 7);
            return <rect key={d[0]} x={w * C + 1} y={TOP + (n % 7) * C} width={C - 3} height={C - 3} rx="2.5" className={`day ${seen ? "day-in" : ""}`}
              style={{ fill: `var(--l${d[2]})`, transitionDelay: `${w * 14}ms` }} stroke={on === d ? "var(--chalk)" : "none"} strokeWidth="1.5" onPointerEnter={() => setOn(d)} />;
          })}
        </svg>
      </div>
      <p className="mt-3 text-dim">{on ? line(on) : `Busiest day: ${line(best)}`}</p>
    </div>
  );
}
