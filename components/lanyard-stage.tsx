"use client";
import dynamic from "next/dynamic";
import { Component, useEffect, useState, type ReactNode } from "react";
import { cardImage, idCard, lostCard } from "@/lib/card-art";
import { reduced } from "@/lib/bus";

const Lanyard = dynamic(() => import("./lanyard"), { ssr: false });

class Guard extends Component<{ fallback: ReactNode; children: ReactNode }, { bad: boolean }> {
  state = { bad: false };
  static getDerivedStateFromError() { return { bad: true }; }
  render() { return this.state.bad ? this.props.fallback : this.props.children; }
}

function Flat({ text, side }: { text: typeof idCard; side: boolean }) {
  const [src, setSrc] = useState("");
  useEffect(() => {
    cardImage(text).then(setSrc);
  }, [text]);
  return (
    <div className={`flex h-full items-center justify-center ${side ? "lg:justify-end lg:pr-[12%]" : ""}`}>
      {src && <img src={src} alt="" className="h-[min(65%,460px)] rounded-xl" />}
    </div>
  );
}

export function LanyardStage({ variant = "id" }: { variant?: "id" | "lost" }) {
  const text = variant === "id" ? idCard : lostCard;
  const side = variant === "id";
  const [mode, setMode] = useState<{ flat: boolean; wide: boolean } | null>(null);

  useEffect(() => {
    const mq = matchMedia("(min-width: 1024px)");
    let flat = reduced();
    if (!flat) try { flat = !document.createElement("canvas").getContext("webgl2"); } catch { flat = true; }
    const set = () => setMode({ flat, wide: mq.matches });
    set();
    mq.addEventListener("change", set);
    return () => mq.removeEventListener("change", set);
  }, []);

  if (!mode) return null;
  const flat = <Flat text={text} side={side} />;
  if (mode.flat) return flat;
  return (
    <Guard fallback={flat}>
      <Lanyard key={String(mode.wide)} text={text} offset={side && mode.wide ? 0.25 : 0} />
    </Guard>
  );
}
