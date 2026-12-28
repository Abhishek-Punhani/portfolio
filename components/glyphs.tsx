// Hand-drawn symbols, one per project. The letter is अ, the first letter of "Abhishek" in Hindi.
import type { ReactNode } from "react";

const art = {
  a: <text x="32" y="47" textAnchor="middle" fontFamily="Kalam" fontWeight="700" fontSize="46" fill="currentColor" stroke="none">अ</text>,
  prompt: <><path d="M14 20 27 32 14 45M33 46H51" /></>,
  branch: <><circle cx="19" cy="15" r="6" /><circle cx="19" cy="49" r="6" /><circle cx="46" cy="23" r="6" /><path d="M19 21V43M46 29C46 40 20 33 19 43" /></>,
  stack: <><path d="M12 18C12 8 52 8 52 18S12 28 12 18V46C12 56 52 56 52 46V18M12 32C12 42 52 42 52 32" /></>,
  note: <><path d="M24 47V15L48 10V42" /><path d="M24 24 48 19" /><ellipse cx="18" cy="48" rx="7" ry="5" /><ellipse cx="42" cy="43" rx="7" ry="5" /></>,
  key: <><circle cx="21" cy="24" r="11" /><path d="M29 32 51 53M43 45 49 39M37 39 42 34" /><circle cx="19" cy="22" r="2.5" /></>,
  moon: <><path d="M40 9C22 10 11 24 15 39S38 58 50 47C36 47 27 35 31 23 33 16 36 12 40 9Z" /><path d="M48 14V22M44 18H52M54 30V34" /></>,
  candles: <><path d="M16 12V52M32 8V46M48 18V56" /><path d="M11 22H21V42H11ZM27 15H37V31H27ZM43 28H53V48H43Z" fill="var(--tile, #1b1d22)" /></>,
  lamp: <><path d="M22 21H42L47 48H17Z" /><path d="M25 21C25 7 39 7 39 21M14 54H50M32 42C25 38 31 33 32 28 34 33 39 38 32 42Z" /></>,
  scales: <><path d="M32 9V53M20 54H44M12 18 52 15" /><path d="M12 18 5 37H20ZM52 15 45 34H60ZM5 37C6 45 19 45 20 37M45 34C46 42 59 42 60 34" /></>,
  house: <><path d="M8 32 32 11 56 32M15 27V53H49V27" /><path d="M27 53V39H37V53" /></>,
  orbit: <><circle cx="32" cy="32" r="9" /><path d="M10 45C2 32 48 6 55 19S18 58 10 45Z" /><circle cx="52" cy="16" r="3.5" fill="currentColor" /></>,
  helm: <><circle cx="32" cy="32" r="15" /><circle cx="32" cy="32" r="4" /><path d="M32 6V28M32 36V58M6 32H28M36 32H58M14 14 29 29M35 35 50 50M50 14 35 29M29 35 14 50" /></>,
  link: <><path d="M6 27 17 17 28 27V44H6ZM36 27 47 17 58 27V44H36Z" /><path d="M17 17C24 6 40 6 47 17" strokeDasharray="4 5" /></>,
} satisfies Record<string, ReactNode>;

export type GlyphName = keyof typeof art;

export function Glyph({ name, className = "" }: { name: GlyphName; className?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden className={className} fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round">
      {art[name]}
    </svg>
  );
}
