"use client";
import { useEffect, useRef, useState } from "react";
import data from "@/lib/github.json";

// The picture is public/snake.svg, the snake from the GitHub profile in the site's colours.
// This lays the months and a hover target for every day over its grid (16 units a day).

type Day = [string, number, number];
const days = data.days as Day[];
const C = 16;
const pad = new Date(days[0][0] + "T00:00Z").getUTCDay();
const fmt = (d: string, o: Intl.DateTimeFormatOptions) => new Date(d + "T00:00Z").toLocaleDateString("en-GB", { ...o, timeZone: "UTC" });
const months = days.flatMap(([d], i) => (d.endsWith("-01") ? [{ x: Math.floor((i + pad) / 7), t: fmt(d, { month: "short" }) }] : []));
const best = days.reduce((a, b) => (b[1] > a[1] ? b : a));
const line = (d: Day) => `${d[1] || "No"} contribution${d[1] === 1 ? "" : "s"} on ${fmt(d[0], { day: "numeric", month: "long", year: "numeric" })}`;

export function Contributions() {
  const box = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState<Day | null>(null);
  useEffect(() => { box.current!.scrollLeft = 1e4; }, []);
  return (
    <div>
      <div ref={box} className="overflow-x-auto pb-2" tabIndex={0} role="group" aria-label="Contribution calendar, scrolls sideways on small screens">
        <svg viewBox="-2 -50 852 212" className="block w-full min-w-[760px]" role="img" aria-label={`${data.total} contributions in the last year, being eaten by a snake`} onPointerLeave={() => setOn(null)}>
          {months.map((m) => <text key={m.x} x={m.x * C + 2} y="-36" fontSize="12" fill="var(--dim)">{m.t}</text>)}
          <image href="/snake.svg" x="-16" y="-32" width="880" height="192" />
          {days.map((d, i) => {
            const n = i + pad;
            return <rect key={d[0]} x={Math.floor(n / 7) * C + 1} y={(n % 7) * C + 1} width={C - 2} height={C - 2} rx="3" fill="transparent" stroke={on === d ? "var(--chalk)" : "none"} strokeWidth="1.5" onPointerEnter={() => setOn(d)} />;
          })}
        </svg>
      </div>
      <p className="mt-3 text-dim">{on ? line(on) : `Busiest day: ${line(best)}`}</p>
    </div>
  );
}
