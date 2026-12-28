// Refreshes lib/github.json and public/snake.svg from public GitHub data. Runs before every build;
// if GitHub can't be reached, the last snapshot is kept.
import { writeFile } from "node:fs/promises";
const user = "Abhishek-Punhani";
const get = async (url) => {
  const headers = { "User-Agent": "portfolio-build" };
  // GitHub Actions provides a token, which avoids the shared rate limit
  if (process.env.GITHUB_TOKEN && url.startsWith("https://api.github.com/")) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const r = await fetch(url, { headers, signal: AbortSignal.timeout(15000) });
  if (!r.ok) throw new Error(`${r.status} from ${url}`);
  return r;
};
try {
  const html = await (await get(`https://github.com/users/${user}/contributions`)).text();
  const tips = new Map([...html.matchAll(/for="(contribution-day-component-[\d-]+)"[^>]*>\s*([\d,]+|No) contribution/g)].map((m) => [m[1], m[2] === "No" ? 0 : +m[2].replace(",", "")]));
  const days = [...html.matchAll(/data-date="([\d-]+)" id="([^"]+)" data-level="(\d)"/g)]
    .map((m) => [m[1], tips.get(m[2]) ?? 0, +m[3]]).sort((a, b) => (a[0] < b[0] ? -1 : 1));
  if (days.length < 300) throw new Error("the calendar markup changed");
  const orgs = {};
  let merged = 0;
  for (let page = 1; page <= 10; page++) {
    const q = encodeURIComponent(`author:${user} is:pr is:merged is:public`);
    const d = await (await get(`https://api.github.com/search/issues?q=${q}&per_page=100&page=${page}`)).json();
    merged = d.total_count;
    for (const i of d.items) { const o = i.repository_url.split("/").at(-2); orgs[o] = (orgs[o] ?? 0) + 1; }
    if (page * 100 >= merged) break;
  }
  const total = days.reduce((s, d) => s + d[1], 0);
  await writeFile(new URL("../lib/github.json", import.meta.url), JSON.stringify({ total, merged, orgs, days }));
  console.log(`GitHub: ${total} contributions, ${merged} merged pull requests`);
} catch (e) {
  console.warn(`GitHub data not refreshed (${e.message}). Using the last snapshot.`);
  if (process.env.STATS_REQUIRED === "true") process.exit(1);
}

// The contribution snake from the profile README, in the site's colours. The last copy is kept if this fails.
try {
  const ink = { cb: "#ffffff0d", cs: "#5574f7", ce: "#23262e", c0: "#23262e", c1: "#54452a", c2: "#8a6c30", c3: "#c09439", c4: "#f0b840" };
  const svg = await (await get(`https://raw.githubusercontent.com/${user}/${user}/output/github-contribution-grid-snake-dark.svg`)).text();
  if (!svg.startsWith("<svg") || !svg.includes(":root{--cb:")) throw new Error("the snake's markup changed");
  const out = svg.replace(/:root\{[^}]*\}/, `:root{${Object.entries(ink).map(([k, v]) => `--${k}:${v}`).join(";")}}`)
    .replace("</style>", "@media (prefers-reduced-motion:reduce){*{animation:none!important}}</style>");
  await writeFile(new URL("../public/snake.svg", import.meta.url), out);
  console.log("GitHub: snake refreshed");
} catch (e) {
  console.warn(`Snake not refreshed (${e.message}). Using the last copy.`);
}
