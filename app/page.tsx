import type { ReactNode } from "react";
import { AnnDemo } from "@/components/ann-demo";
import { Contributions } from "@/components/contributions";
import { Cursor } from "@/components/cursor";
import { Ending } from "@/components/ending";
import { Glyph } from "@/components/glyphs";
import { Island } from "@/components/island";
import { Keyboard } from "@/components/keyboard";
import { LanyardStage } from "@/components/lanyard-stage";
import { Greeting } from "@/components/greeting";
import { Strip } from "@/components/strip";
import { SayHi } from "@/components/say-hi";
import { Shell } from "@/components/shell";
import { GitHash, MailTalk, RedisWire } from "@/components/systems";
import { NumberTicker } from "@/components/ui/number-ticker";
import { Drift, Mat } from "@/components/work";
import { awards, experience, me, orgs, record, stack, systems } from "@/lib/data";
import gh from "@/lib/github.json";

function Section({ id, title, intro, children }: { id: string; title: string; intro?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} className="pt-28 sm:pt-40">
      <h2 className="text-4xl sm:text-6xl">{title}</h2>
      {intro && <p className="mt-5 max-w-[56ch] text-lg text-dim">{intro}</p>}
      <div className="mt-12">{children}</div>
    </section>
  );
}

const Num = ({ v, d = 0 }: { v: number; d?: number }) => <NumberTicker value={v} decimalPlaces={d} className="tracking-tight text-inherit dark:text-inherit" />;

function System({ s, children }: { s: { name: string; lang: string; what: string; url?: string }; children?: ReactNode }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4"><h3 className="text-3xl">{s.url ? <a href={s.url} className="link">{s.name}</a> : s.name}</h3><span className="text-dim">{s.lang}</span></div>
      <p className="mt-3 max-w-[60ch] text-lg">{s.what}</p>
      {children}
    </div>
  );
}

export default function Home() {
  const counts = gh.orgs as Record<string, number>;
  return (
    <>
      <Island />
      <Cursor />
      <main className="mx-auto max-w-[1240px] px-5 pb-24 sm:px-8">
        <header className="relative lg:h-dvh lg:min-h-[680px]">
          <div className="relative pt-24 lg:h-full lg:pb-10">
            <div className="relative lg:h-full">
              <div aria-hidden className="rough absolute inset-0 rounded-[36px] bg-cobalt" />
              <div aria-hidden className="absolute inset-3 overflow-hidden rounded-[26px] bg-sheet sm:inset-5"><div className="grid-paper absolute inset-0 [mask-image:linear-gradient(#000_30%,transparent_90%)]" /></div>
              <div className="relative z-10 px-9 pt-16 sm:px-16 lg:pointer-events-none lg:flex lg:h-full lg:max-w-[66%] lg:flex-col lg:justify-center lg:py-10">
                <h1 className="text-[clamp(2.75rem,6.6vw,5.75rem)] leading-[.95]">
                  <span className="print block">Abhishek</span> <span className="print block">Punhani</span>
                </h1>
                <p className="mt-8 text-[clamp(1.4rem,2.6vw,2.1rem)] leading-tight">I build software that<Ending /></p>
                <p className="mt-5 text-dim">IIT (BHU) Varanasi, GMT +5:30</p>
                <div className="mt-8 flex flex-wrap gap-3 *:pointer-events-auto">
                  <a className="btn btn-solid" href="#work">See the work</a>
                  {me.resume && <a className="btn" href={me.resume}>Resume</a>}
                  <a className="btn" href={me.github}>GitHub</a>
                </div>
                <Greeting />
              </div>
              <div className="h-[470px] lg:hidden" />
            </div>
          </div>
          <div className="absolute inset-x-0 bottom-0 h-[470px] lg:inset-0 lg:h-auto"><LanyardStage /></div>
        </header>
        <Strip />

        <Section id="experience" title="Where I've worked">
          <ul>
            {experience.map((e) => (
              <li key={e.org} className="grid gap-x-10 gap-y-3 border-t-2 border-line py-9 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
                <div><h3 className="text-3xl">{e.org}</h3><p className="mt-2">{e.role}</p><p className="font-hand text-lg text-gold">{e.when}</p></div>
                {e.text && <p className="max-w-[58ch] text-lg">{e.text}</p>}
                {e.org === "Amazon" && <div className="mt-6 md:col-span-2"><AnnDemo /></div>}
              </li>
            ))}
          </ul>
        </Section>

        <Section id="work" title="Things I made"><Drift /></Section>

        <div className="relative pt-28 sm:pt-36">
          <Glyph name="moon" className="rough absolute top-6 right-6 size-24 rotate-12 text-dim sm:size-28" />
          <h2 className="mb-10 text-3xl sm:text-4xl">More on the workbench</h2>
          <Mat />
        </div>

        <Section id="github" title={`${gh.total} contributions`} intro="That's the last year on GitHub.">
          <Contributions />
          <div className="mt-16 grid gap-x-14 gap-y-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]">
            <div>
              <p className="font-display text-6xl font-medium"><Num v={gh.merged} /></p>
              <p className="mt-2 max-w-[30ch] text-dim">merged pull requests. These are some of the teams who said yes.</p>
              <a className="link mt-5 inline-block" href={me.github}>Follow along on GitHub</a>
            </div>
            <ul className="grid gap-x-10 sm:grid-cols-2">
              {orgs.filter(([o]) => counts[o]).map(([o, n]) => (
                <li key={o} className="border-t-2 border-line">
                  <a href={`https://github.com/search?q=org%3A${o}+author%3AAbhishek-Punhani+is%3Amerged&type=pullrequests`} className="flex justify-between py-4 text-lg transition-colors hover:text-gold"><span>{n}</span><span className="tabular-nums">{counts[o]}</span></a>
                </li>
              ))}
            </ul>
          </div>
        </Section>

        <Section id="systems" title="Built from scratch" intro="I love designing systems, and the best way I know to understand one is to write it myself.">
          <div id="ownmail" className="grid scroll-mt-24 gap-x-14 gap-y-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
            <System s={systems.ownmail}><p className="mt-4 text-dim">{systems.ownmail.status}</p></System>
            <MailTalk />
          </div>
          <div className="mt-20 grid gap-x-14 gap-y-16 lg:grid-cols-2">
            <div className="grid content-start gap-7"><System s={systems.redis} /><RedisWire /></div>
            <div className="grid content-start gap-7"><System s={systems.git} /><GitHash /></div>
          </div>
          <div className="mt-20 grid gap-7"><System s={systems.shell} /><Shell /></div>
        </Section>

        <div id="tools" className="pt-28 sm:pt-40">
          <h2 className="mb-6 text-3xl sm:text-4xl">Tools I use</h2>
          <Keyboard />
          <dl className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {stack.map((s) => <div key={s.name}><dt className="font-hand text-xl text-gold">{s.name}</dt><dd className="mt-2">{s.items.join(", ")}</dd></div>)}
          </dl>
        </div>

        <section id="achievements" className="scroll-mt-20 pt-28 sm:pt-40">
          <div className="relative overflow-hidden rounded-[28px] bg-sheet px-6 py-12 sm:px-12 sm:py-16">
            <div aria-hidden className="grid-paper absolute inset-0 [mask-image:linear-gradient(to_bottom_left,#000,transparent_60%)]" />
            <div className="relative">
              <h2 className="text-4xl sm:text-6xl">Achievements</h2>
              <div className="mt-12 grid grid-cols-2 gap-x-8 gap-y-10 lg:grid-cols-4">
                {record.map((r) => <div key={r.what}><p className="font-display text-4xl font-medium text-gold sm:text-5xl"><Num v={r.value} d={r.decimals} /></p><p className="mt-2 text-lg font-semibold">{r.what}</p><p className="text-dim">{r.note}</p></div>)}
              </div>
              <dl className="mt-12 grid gap-x-8 gap-y-8 border-t-2 border-line pt-10 sm:grid-cols-2 lg:grid-cols-4">
                {awards.map((a) => <div key={a.name}><dt className="font-hand text-xl text-gold">{a.name}</dt>{a.items.map((x) => <dd key={x} className="mt-1.5">{x}</dd>)}</div>)}
              </dl>
            </div>
          </div>
        </section>

        <section id="contact" className="pt-32 sm:pt-44">
          <div className="grid items-center gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
            <div>
              <h2 className="text-5xl sm:text-7xl">Say hi</h2>
              <p className="mt-6 max-w-[36ch] text-lg text-dim">Tick a box and I’ll know what to expect. I graduate in May 2027.</p>
              <p className="mt-6 flex gap-6"><a className="link" href={me.github}>GitHub</a><a className="link" href={me.linkedin}>LinkedIn</a></p>
              <Glyph name="note" className="rough mt-10 hidden size-28 -rotate-12 text-dim lg:block" />
            </div>
            <SayHi />
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <figure className="mt-28"><img src="/snake.svg" width={880} height={192} loading="lazy" alt="A snake eating its way through a year of my GitHub contributions" className="mx-auto block h-auto w-full max-w-[1000px]" /><figcaption className="mt-2 text-center text-dim">Fed daily by my GitHub contributions.</figcaption></figure>
          <p className="mt-24 -rotate-3 text-center font-hand text-5xl font-bold text-gold">Abhishek</p>
        </section>
      </main>
    </>
  );
}
