import { me } from "./data";

// The 3D card samples one square texture: front on the left half, back on the right,
// both using only the top 75.5% of the height.
const S = 2048, W = 1024, H = 1546;
const BLUE = "#2746c4", GOLD = "#f0b840", PAPER = "#f6f7fb", MUTE = "#55648c";
const disp = (px: number, w = 600) => `${w} ${px}px "Chakra Petch", sans-serif`;
const text = (px: number, w = 500) => `${w} ${px}px "Hanken Grotesk Variable", sans-serif`;

type Pt = [number, number];
function trace(c: CanvasRenderingContext2D, pts: Pt[], w: number, color: string) {
  c.strokeStyle = color; c.lineWidth = w; c.lineCap = "round"; c.lineJoin = "round";
  c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke();
}
function pad(c: CanvasRenderingContext2D, x: number, y: number, r: number, hole: string) {
  c.fillStyle = GOLD; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  c.fillStyle = hole; c.beginPath(); c.arc(x, y, r * 0.42, 0, 7); c.fill();
}

// An "A" and "P" drawn as one line each.
function monogram(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  c.fillStyle = BLUE; c.fillRect(x, y, w, h);
  for (let i = 0; i < 9; i++) {
    const o = i * 34;
    trace(c, [[x + w - 300 + o, y - 10], [x + w - 300 + o, y + 60 + o * 0.4], [x + w + 40, y + 400 - o * 0.6]], 6, "#4766e0");
    trace(c, [[x - 10, y + h - 290 + o], [x + 50 + o * 0.4, y + h - 290 + o], [x + 380 - o * 0.6, y + h + 40]], 6, "#4766e0");
  }
  const b = y + h - 110, t = y + 130;
  const A: Pt[] = [[x + 130, b], [x + 130, t + 110], [x + 240, t], [x + 320, t], [x + 430, t + 110], [x + 430, b]];
  const P: Pt[] = [[x + 530, b], [x + 530, t], [x + 700, t], [x + 780, t + 80], [x + 780, t + 170], [x + 700, t + 250], [x + 530, t + 250]];
  trace(c, A, 44, GOLD); trace(c, [[x + 130, t + 250], [x + 430, t + 250]], 44, GOLD); trace(c, P, 44, GOLD);
  pad(c, x + 130, b, 44, BLUE); pad(c, x + 430, b, 44, BLUE); pad(c, x + 530, b, 44, BLUE);
  c.restore();
}

export type CardText = { top: string; name: [string, string]; line: string; foot: string };
export const idCard: CardText = {
  top: "IIT (BHU)",
  name: ["Abhishek", "Punhani"],
  line: "Electrical Engineering, 2027",
  foot: "github.com/Abhishek-Punhani",
};
export const lostCard: CardText = {
  top: "404",
  name: ["Wrong", "turn"],
  line: "There is no page here",
  foot: "Pull the card, then head home",
};

function front(c: CanvasRenderingContext2D, t: CardText, photo: HTMLImageElement | null) {
  c.fillStyle = PAPER; c.fillRect(0, 0, W, H);
  c.fillStyle = BLUE; c.font = disp(50); c.textAlign = "left"; c.fillText(t.top, 82, 210);
  const x = 82, y = 262, w = W - 164, h = 640;
  if (photo) {
    const k = Math.max(w / photo.width, h / photo.height);
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    c.drawImage(photo, x + (w - photo.width * k) / 2, y + (h - photo.height * k) / 2, photo.width * k, photo.height * k);
    c.restore();
  } else monogram(c, x, y, w, h);
  c.fillStyle = BLUE; c.font = disp(142); c.fillText(t.name[0], 74, 1052); c.fillText(t.name[1], 74, 1184);
  c.fillStyle = MUTE; c.font = text(48); c.fillText(t.line, 82, 1282); c.fillText(t.foot, 82, 1350);
  c.fillStyle = GOLD; for (let i = 0; i < 18; i++) c.fillRect(82 + i * 48.6, 1430, 32, 116);
}

function back(c: CanvasRenderingContext2D) {
  c.fillStyle = BLUE; c.fillRect(W, 0, W, H);
  for (let i = 0; i < 12; i++)
    trace(c, [[W + 82 + i * 44, 200], [W + 82 + i * 44, 520 + i * 26], [W + 380 + i * 44, 820 + i * 26], [W + 380 + i * 44, 1400]], 9, i % 4 ? "#4766e0" : GOLD);
  c.fillStyle = "#fff"; c.font = disp(64); c.textAlign = "left"; c.fillText("If found, return", W + 82, 1240); c.fillText("to a terminal.", W + 82, 1316);
}

export async function drawCard(t: CardText) {
  await Promise.all([document.fonts.load(disp(50)), document.fonts.load(text(48))]).catch(() => {});
  let photo: HTMLImageElement | null = null;
  if (me.photo) {
    photo = new Image(); photo.src = me.photo;
    await photo.decode().catch(() => { photo = null; });
  }
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const c = cv.getContext("2d")!;
  front(c, t, photo); back(c);
  return cv;
}

export async function cardImage(t: CardText) {
  const src = await drawCard(t);
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  cv.getContext("2d")!.drawImage(src, 0, 0);
  return cv.toDataURL();
}

export function drawStrap() {
  const cv = document.createElement("canvas"); cv.width = 512; cv.height = 128;
  const c = cv.getContext("2d")!;
  c.fillStyle = GOLD; c.fillRect(0, 0, 512, 128);
  c.fillStyle = "#15161a"; c.font = disp(60); c.textBaseline = "middle"; c.fillText("punhani.site", 90, 68);
  return cv;
}
