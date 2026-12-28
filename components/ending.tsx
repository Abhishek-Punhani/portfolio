"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { endings } from "@/lib/data";
import { reduced } from "@/lib/bus";

export function Ending() {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (reduced()) return;
    const t = setInterval(() => setI((n) => (n + 1) % endings.length), 2600);
    return () => clearInterval(t);
  }, []);
  return (
    <span className="relative block h-[1.35em]">
      <span className="sr-only">{endings.join(" ")}</span>
      <AnimatePresence initial={false}>
        <motion.span aria-hidden key={i} className="absolute left-0 whitespace-nowrap pr-3 font-hand font-bold text-gold"
          initial={{ clipPath: "inset(-20% 100% -20% 0)" }} animate={{ clipPath: "inset(-20% 0% -20% 0)" }}
          exit={{ opacity: 0, y: -14 }} transition={{ duration: 0.55, ease: [0.5, 0, 0.2, 1] }}>
          {endings[i]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
