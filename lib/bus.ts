export const say = (text: string) => window.dispatchEvent(new CustomEvent("island", { detail: text }));
export const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
