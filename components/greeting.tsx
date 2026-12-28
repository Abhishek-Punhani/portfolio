"use client";
import { useEffect, useState } from "react";

// Greetings that write themselves in, one after another, each with its own hand. Motion is in globals.css.
// w is the width of the word's box. The wave, rock and thumb outlines are from Lucide (ISC).
const greetings = [
  { text: "Hola!", lang: "es", ms: 3400, w: 134, hand: "rock" },
  { text: "Hello", lang: "en", ms: 3600, w: 130, hand: "wave" },
  { text: "Kem Cho", lang: "gu-Latn", ms: 3400, w: 230, hand: "thumb" },
  { text: "नमस्ते", lang: "hi", ms: 6000, w: 160, hand: "join" },
];
const outlines: Record<string, string> = {
  rock: "M18 12.5V10a2 2 0 0 0-2-2a2 2 0 0 0-2 2v1.4M14 11V9a2 2 0 1 0-4 0v2M10 10.5V5a2 2 0 1 0-4 0v9M7 15l-1.760-1.760a2 2 0 0 0-2.830 2.820l3.600 3.600C7.500 21.140 9.200 22 12 22h2a8 8 0 0 0 8-8V7a2 2 0 1 0-4 0v5",
  wave: "M18 11V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2M14 10V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v2M10 10.5V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2v8M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.800 0-4.500-.860-5.990-2.340l-3.600-3.600a2 2 0 0 1 2.830-2.820L7 15",
  thumb: "M7 10v12M15 5.880 14 10h5.830a2 2 0 0 1 1.920 2.560l-2.330 8A2 2 0 0 1 17.500 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.760a2 2 0 0 0 1.790-1.110L12 2a3.130 3.130 0 0 1 3 3.880Z",
};
const last = greetings.length - 1;

const hand = "M31.200 5C28.600 5.600 27.400 8 26.900 11L23.800 28C22.800 33 17.500 38.500 15.500 45L25.500 55C27.500 51.500 31.200 50 31.200 45Z";
const Hand = () => (
  <>
    <path d={hand} />
    <path d="M31.200 27C28 28.500 26.800 32 26.300 36" />
    <path d="M13 47.500L23.500 58" strokeWidth="4" />
  </>
);

export function Greeting() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still && i === last) return;
    const t = setTimeout(() => setI(still ? last : (i + 1) % greetings.length), still ? 0 : greetings[i].ms);
    return () => clearTimeout(t);
  }, [i]);
  const g = greetings[i];
  return (
    <div className="mt-6 h-10 text-gold sm:mt-9 sm:h-16">
      <p className="sr-only" lang="hi">नमस्ते</p>
      <div key={i} aria-hidden className="greet flex h-full items-center gap-2 sm:gap-3" style={{ animationDelay: `${g.ms - 300}ms` }}>
        <svg viewBox={`0 0 ${g.w} 74`} className="h-full w-auto overflow-visible">
          <text x="2" y="52" lang={g.lang} className="greet-word">{g.text}</text>
        </svg>
        {i === last && (
          <svg viewBox="0 0 64 64" className="h-8 w-auto overflow-visible sm:h-12" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <g className="hand-l"><Hand /></g>
            <g className="hand-r"><g transform="matrix(-1 0 0 1 64 0)"><Hand /></g></g>
            <path className="hand-rays" d="M18 13L13 9M14.500 23L8 21.500M46 13L51 9M49.500 23L56 21.500" />
          </svg>
        )}
        {outlines[g.hand] && (
          <svg viewBox="0 0 24 24" className={`hand-pop hand-${g.hand} h-8 w-auto overflow-visible sm:h-11`} fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
            <path d={outlines[g.hand]} />
          </svg>
        )}
      </div>
    </div>
  );
}
