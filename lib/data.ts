// Everything the site says about you lives here.
import type { FigureName } from "@/components/figures";
import type { GlyphName } from "@/components/glyphs";

const gh = (repo: string) => `https://github.com/Abhishek-Punhani/${repo}`;

export const me = {
  name: "Abhishek Punhani",
  email: "punhani.manavabhi@gmail.com",
  github: "https://github.com/Abhishek-Punhani",
  linkedin: "https://linkedin.com/in/abhishek-punhani",
  // Put the PDF in public/ and set "/resume.pdf", or paste a link. The Resume button shows once this is set.
  resume: null as string | null,
  // Put a photo in public/ and set e.g. "/me.jpg" to show it on the ID card.
  photo: null as string | null,
};

// "I build software that ..." Each ending is something one of your projects does.
export const endings = ["works offline.", "keeps secrets.", "sings along.", "solves murders."];

export const sections = [
  { id: "experience", label: "Experience" },
  { id: "work", label: "Work" },
  { id: "github", label: "GitHub" },
  { id: "systems", label: "Systems" },
  { id: "tools", label: "Tools" },
  { id: "achievements", label: "Achievements" },
  { id: "contact", label: "Contact" },
];

// The three notes pinned between the work. Written for you from your projects: make them yours.
export const notes = ["Build the thing you wish you had.", "Your data stays on your machine.", "To understand it, rebuild it."];

// A card shows either a screenshot (image) or one of the live pictures in components/figures.tsx.
export type Pinned = { name: string; what: string; lang: string; url?: string; image?: string; figure?: FigureName; button?: string };
export const pinned: Pinned[] = [
  { name: "FPGA Aerial Target Classification", lang: "FPGA", what: "Spots aerial targets on a Kria KV260 board at 470+ frames a second, with 94.13% accuracy. Built for DRDO's DYSL-CT lab.", figure: "frames" },
  { name: "AgentInvest", lang: "Python", what: "Quant research and trading for 500+ symbols, from price to decision in under 100 ms. QuantStream runs the same code on old files and live feeds.", url: gh("agentinvest"), figure: "pipeline" },
  { name: "GeoNLI", lang: "Python", what: "Ask a satellite image a question in plain words. Fine-tuned Qwen3-VL and SAM3 answer it or outline it, with no internet needed.", figure: "grounding" },
  { name: "onceenv", lang: "Go", what: "Set a secret once and use it in every project, with your team, and in every Kubernetes cluster.", url: "https://abhishek-punhani.github.io/onceenv/", image: "/work/onceenv.jpg" },
  { name: "Lyric Captions", lang: "Swift", what: "Live lyrics for whatever Spotify is playing, in an island over your other apps.", url: "https://abhishek-punhani.github.io/lyric-captions/", figure: "lyrics", button: "Try now" },
  { name: "ownmail", lang: "Go", what: "My own mail server, from the first SMTP greeting to an encrypted vault and a mailbox in the browser.", url: "#ownmail", image: "/work/ownmail.jpg" },
  { name: "Mercy House", lang: "Python", what: "A murder mystery for AI detectives. They search, interview and compare evidence, and a lucky guess scores zero.", url: gh("mercy-house"), image: "/work/mercy-house.jpg" },
  { name: "Shravya", lang: "JavaScript", what: "Real-time chat with groups, files, voice notes, and voice and video calls.", url: gh("Shravya"), figure: "chat" },
  { name: "MetaBet", lang: "TypeScript", what: "Dice, Mines and Plinko, played from a crypto wallet against a smart contract.", url: gh("MetaBet"), figure: "plinko" },
  { name: "sshlink", lang: "Go", what: "Pair two of your own computers with a six-digit code, then SSH between them in one click.", url: "https://abhishek-punhani.github.io/sshlink/", image: "/work/sshlink.jpg" },
  { name: "Ghar", lang: "TypeScript", what: "Walk your room on a video call with an AI designer. It sees what you see, talks back, and redoes the room while you argue.", url: gh("Ghar"), figure: "room" },
];

export const stickers: { name: string; what: string; lang: string; url: string; glyph: GlyphName }[] = [
  { name: "Forma", what: "Ask for a dataset in plain words, with every record linked to its source", lang: "TypeScript", url: gh("N8N-workflow-agent"), glyph: "stack" },
  { name: "NyayaLens", what: "An AI paralegal that interviews clients in Hindi or English", lang: "Python", url: gh("paralegel-ai"), glyph: "scales" },
  { name: "LunarLens", what: "Chandrayaan-2 X-ray data on a 3D moon", lang: "TypeScript", url: gh("LunarLens"), glyph: "moon" },
  { name: "BullReckon", what: "A trading platform made of microservices", lang: "TypeScript", url: gh("BullReckon"), glyph: "candles" },
  { name: "constellation-web", what: "Mission control for a fleet of satellites", lang: "Svelte", url: gh("constellation-web"), glyph: "orbit" },
  { name: "zarf-verifiable-release", what: "A signed release anyone can verify, even offline", lang: "Shell", url: gh("zarf-verifiable-release"), glyph: "key" },
];

// Rebuilt from scratch: the Systems section
export const systems = {
  ownmail: { name: "ownmail", lang: "Go", url: undefined as string | undefined, // add the repo link once it is public
    what: "Every rule of email, written by hand: the SMTP conversation, SPF, DKIM and DMARC to catch forged senders, a spam filter, IMAP for phones, and a vault built to resist quantum computers.",
    status: "An early version, for test mail only. Send it something and watch how it answers." },
  redis: { name: "redis-go", lang: "Go", url: gh("redis-go"), what: "The Redis protocol, streams, sorted sets, transactions, pub/sub, saving to disk, and followers that copy the leader." },
  git: { name: "git-cpp", lang: "C++", url: gh("git-cpp"), what: "The part of Git that never forgets: files and folders stored under the hash of what's inside them." },
  shell: { name: "shell-cpp", lang: "C++", url: gh("shell-cpp"), what: "Quoting, pipes, redirection, history and tab completion. This terminal is a tiny version of all of these, so type something." },
};
export const scratch = [systems.redis, systems.git, systems.shell];

// GitHub org -> name shown next to your merged pull requests
export const orgs: [string, string][] = [
  ["learningequality", "Learning Equality"], ["COPS-IITBHU", "COPS IIT (BHU)"], ["technex-iit-bhu", "Technex"],
  ["kubestellar", "KubeStellar"], ["mindersec", "Minder"], ["shopstr-eng", "Shopstr"],
];

export const experience = [
  { org: "Ema", role: "AI Resident", when: "Now", text: "" }, // add a line about your work here
  { org: "Amazon", role: "SDE Intern, RBS Tech", when: "Jun – Jul 2026", text: "Built a distributed recommendation pipeline on Spark and FAISS that finishes in under 10 minutes and keeps 95% of retrieval quality, plus defect monitoring with Slack and email alerts." },
  { org: "Learning Equality", role: "Google Summer of Code", when: "May – Sep 2026", text: "Built an offline-first assessment editor in Vue. Six question types plug themselves in, and it writes standards-compliant QTI 3.0 in the browser." },
  { org: "KubeStellar (CNCF)", role: "IFOS Intern", when: "Feb – May 2026", text: "Worked on the multi-cluster Kubernetes console and control plane, and triaged 50+ issues across the CLI, UI and backend." },
];

export const stack = [
  { name: "Languages", items: ["Go", "TypeScript", "Python", "C++", "Rust", "Bash"] },
  { name: "Web and data", items: ["Next.js", "Vue.js", "FastAPI", "Express.js", "PostgreSQL", "MongoDB"] },
  { name: "Infrastructure", items: ["Kubernetes", "Docker", "Kafka", "Redis", "Terraform", "Argo CD", "AWS"] },
  { name: "ML", items: ["LLMs and VLMs", "RAG", "FAISS", "PySpark", "LoRA", "LangGraph"] },
];

export const record: { what: string; value: number; decimals?: number; suffix?: string; note: string }[] = [
  { what: "Codeforces", value: 1648, note: "Expert, rank 364 in Round 998 (Div. 3)" },
  { what: "CodeChef", value: 1623, note: "3 stars, global rank 70 in Starters 190" },
  { what: "LeetCode", value: 1663, note: "Contest rating" },
  { what: "CGPA", value: 9.17, decimals: 2, note: "Out of 10, IIT (BHU)" },
];

export const awards: { name: string; items: string[] }[] = [
  { name: "Hackathons", items: ["Bronze, BNY Mini-Hackathon 2026", "Finalist, Sarvam AI", "Finalist, SLCR FLOWCODE"] },
  { name: "Inter IIT Tech Meet", items: ["Pathway, 14.0", "Dream11, 13.0"] },
  { name: "Science contests", items: ["Punjab state topper, NSEP (physics)", "Second runner-up in chemistry, Mimamsa 2024"] },
  { name: "JEE 2023", items: ["All India Rank 3254 in Advanced", "All India Rank 2471 in Main"] },
];

export const reasons = ["A full-time role from mid-2027", "An open-source project", "A hackathon team", "Just saying hi"];
