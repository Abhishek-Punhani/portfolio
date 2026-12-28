"use client";
import { me } from "@/lib/data";
import { say } from "@/lib/bus";

export function CopyEmail() {
  return (
    <button className="btn" onClick={async () => {
      try { await navigator.clipboard.writeText(me.email); say("Email copied"); }
      catch { location.href = `mailto:${me.email}`; }
    }}>Copy email</button>
  );
}
