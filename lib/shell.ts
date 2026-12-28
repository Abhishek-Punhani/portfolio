import { experience, me, pinned, record, scratch, stack, stickers } from "./data";

type Entry = { v: string; exp?: number };
const db = new Map<string, Entry>([["status", { v: "graduating May 2027" }]]);
const live = (k: string) => {
  const e = db.get(k);
  if (e?.exp && e.exp < Date.now()) { db.delete(k); return undefined; }
  return e;
};

const files: Record<string, () => string> = {
  "about.txt": () => "I am Abhishek. I study at IIT (BHU), contribute to open source,\nand build tools because I wanted them to exist.",
  "experience.txt": () => experience.map((e) => `${e.when.padEnd(17)} ${e.org}, ${e.role}`).join("\n"),
  "skills.txt": () => stack.flatMap((s) => s.items).join("\n"),
  "record.txt": () => record.map((r) => `${r.what.padEnd(22)} ${r.value}${r.suffix ?? ""}`).join("\n"),
  "projects.txt": () => [...pinned, ...stickers].map((t) => `${t.name.padEnd(24)} ${t.url?.startsWith("http") ? t.url : "not public yet"}`).join("\n"),
  "contact.txt": () => `${me.email}\n${me.github}\n${me.linkedin}`,
};

const read = (f: string) => (Object.hasOwn(files, f) ? files[f]() : undefined);

const help = `ls, cat <file>, echo, grep, wc, clear     the shell part
set <k> <v> [ex <sec>], get, del, incr,
keys, ttl                                 the Redis part
git log                                   the Git part
Pipes work: cat skills.txt | grep a | wc`;

const words = (s: string) => (s.match(/"[^"]*"|'[^']*'|\S+/g) ?? []).map((w) => w.replace(/^(["'])(.*)\1$/, "$2"));

function one(line: string, stdin: string | null): string {
  const [raw = "", ...a] = words(line);
  const cmd = raw.toLowerCase();
  const need = (n: number) => a.length < n;
  const input = (file?: string) => (file ? read(file) : stdin ?? undefined);
  switch (cmd) {
    case "": return "";
    case "help": return help;
    case "ls": return Object.keys(files).join("\n");
    case "whoami": return "guest (the owner is Abhishek)";
    case "pwd": return "/home/abhishek";
    case "echo": return a.join(" ");
    case "date": return new Date().toString();
    case "cat": {
      if (!a[0]) return stdin ?? "usage: cat <file>";
      return a.map((f) => read(f) ?? `cat: ${f}: no such file. Try ls`).join("\n");
    }
    case "grep": {
      if (need(1)) return "usage: grep <text> [file]";
      const t = input(a[1]);
      return t === undefined ? "grep: nothing to search" : t.split("\n").filter((l) => l.toLowerCase().includes(a[0].toLowerCase())).join("\n");
    }
    case "wc": {
      const t = input(a[0]);
      return t === undefined ? "wc: nothing to count" : t ? `${t.split("\n").length} lines, ${words(t).length} words` : "0 lines, 0 words";
    }
    case "ping": return a.join(" ") || "PONG";
    case "set": {
      if (need(2)) return "usage: set <key> <value> [ex <seconds>]";
      const ex = a[2]?.toLowerCase() === "ex" ? Number(a[3]) : undefined;
      if (a.length > 2 && !(ex && ex > 0)) return "(error) ERR syntax error";
      db.set(a[0], { v: a[1], exp: ex && Date.now() + ex * 1000 });
      return "OK";
    }
    case "get": return need(1) ? "usage: get <key>" : live(a[0]) ? `"${live(a[0])!.v}"` : "(nil)";
    case "del": return `(integer) ${a.filter((k) => live(k) && db.delete(k)).length}`;
    case "incr": {
      if (need(1)) return "usage: incr <key>";
      const e = live(a[0]), n = Number(e?.v ?? 0);
      if (!Number.isInteger(n)) return "(error) ERR value is not an integer or out of range";
      db.set(a[0], { v: String(n + 1), exp: e?.exp });
      return `(integer) ${n + 1}`;
    }
    case "keys": { const ks = [...db.keys()].filter(live); return ks.length ? ks.map((k, i) => `${i + 1}) "${k}"`).join("\n") : "(empty array)"; }
    case "ttl": { const e = need(1) ? undefined : live(a[0]); return `(integer) ${!e ? -2 : e.exp ? Math.ceil((e.exp - Date.now()) / 1000) : -1}`; }
    case "git":
      if (a[0] !== "log") return "This one only knows git log. The full version is git-cpp.";
      return ["Dec 2026  ship onceenv, sshlink and lyric-captions", "Oct 2026  build Mercy House and NyayaLens", "Jun 2026  join Amazon as SDE intern", "May 2026  start Google Summer of Code", "Feb 2026  join KubeStellar", "Nov 2025  build QuantStream for Inter IIT 14.0", "2023      init: IIT (BHU)"].join("\n");
    case "repos": return scratch.map((s) => s.url).join("\n");
    case "sudo": return "guest is not in the sudoers file. This incident will be put in a Kafka topic.";
    case "exit": return "You can check out any time you like. Try help.";
    default: return `${cmd}: command not found. Try help`;
  }
}

export function run(line: string) {
  return line.split("|").reduce<string | null>((io, part) => one(part.trim(), io), null) ?? "";
}
