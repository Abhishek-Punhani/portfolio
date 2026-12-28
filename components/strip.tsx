import { Glyph, type GlyphName } from "./glyphs";

const order: GlyphName[] = ["a", "key", "note", "lamp", "link", "stack", "moon", "branch", "helm", "candles", "prompt", "scales", "orbit", "house"];

function Tiles({ names }: { names: GlyphName[] }) {
  return names.map((n, i) => (
    <span key={i} className={`stamp ${i % 3 === 1 ? "stamp-out" : i % 5 === 3 ? "stamp-gold" : ""}`}><Glyph name={n} className="size-[74%]" /></span>
  ));
}

// The row of stamps under the hero, edge to edge
export function Strip() {
  return (
    <div aria-hidden className="mx-[calc(50%-50vw)] mt-16 overflow-hidden lg:mt-6">
      <div className="strip flex w-max"><Tiles names={[...order, ...order, ...order, ...order]} /></div>
    </div>
  );
}
