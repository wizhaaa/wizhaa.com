// Terminal-style mock output shown in the ls preview window, one per project slug.
import type { ReactNode } from "react";

const D = ({ children }: { children: ReactNode }) => <span className="t-dim">{children}</span>;
const A = ({ children }: { children: ReactNode }) => <span className="t-acc">{children}</span>;
const W = ({ children }: { children: ReactNode }) => <span className="t-warm">{children}</span>;
const G = ({ children }: { children: ReactNode }) => <span className="t-ok">{children}</span>;
const P = ({ children }: { children: ReactNode }) => (
  <>
    <span className="t-sigil">$ </span>
    {children}
  </>
);

export const shots: Record<string, { url: string; src: string }> = {
  "cornell-reviews": { url: "cureviews.org", src: "/shots/cureviews.webp" },
  "china-delight": { url: "chinadelightmd.com", src: "/shots/chinad.webp" },
};

export const previews: Record<string, ReactNode[]> = {
  "cornell-reviews": [
    <P>cureviews search "CS 3110"</P>,
    <D>found 1 course · 412 reviews</D>,
    "",
    <>
      <A>CS 3110</A> functional programming
    </>,
    <>
      overall{"    "}<A>████████</A><D>░░</D> 4.2
    </>,
    <>
      difficulty{" "}<W>█████████</W><D>░</D> 4.6
    </>,
    <>
      workload{"   "}<W>█████████</W><D>░</D> 4.5
    </>,
    "",
    <D>“hard, but the best class i've taken.”</D>,
    <D>“start the psets early. seriously.”</D>,
  ],
  zing: [
    <P>zing groups --course CS2110</P>,
    <>
      <G>✓</G> parsed survey responses
    </>,
    <>
      <G>✓</G> matched by availability
    </>,
    <>
      <G>✓</G> balanced group sizes <D>(4)</D>
    </>,
    <>
      <G>✓</G> drafted intro emails
    </>,
    "",
    <>
      groups{"   "}<A>36</A>
    </>,
    <>
      students <A>142</A>
    </>,
    <>
      manual{"   "}<D>0 spreadsheets</D>
    </>,
  ],
  pupil: [
    <P>pupil mentors --subject math</P>,
    <D>NAME{"        "}FOCUS{"       "}MATCH</D>,
    <>
      a. chen{"     "}calculus{"    "}<A>●●●●●</A>
    </>,
    <>
      j. okafor{"   "}statistics{"  "}<A>●●●●</A><D>○</D>
    </>,
    <>
      m. reyes{"    "}algebra{"     "}<A>●●●●</A><D>○</D>
    </>,
    <>
      s. patel{"    "}geometry{"    "}<A>●●●</A><D>○○</D>
    </>,
    "",
    <>
      <W>›</W> request intro with a. chen? <D>[Y/n]</D>
    </>,
  ],
  camlmon: [
    <P>dune exec ./camlmon.exe</P>,
    "",
    <>
      <D>a wild</D> <W>OCTOCAML</W> <D>appeared!</D>
    </>,
    "",
    <>
      OCTOCAML{"  "}<D>lv 12</D>{"  "}hp <G>█████</G><D>░░</D>
    </>,
    <>
      LAMBDRA{"   "}<D>lv 14</D>{"  "}hp <W>███</W><D>░░░░</D>
    </>,
    <D>─────────────────────────────</D>,
    <>
      <A>› FIGHT</A>
      {"   "}BAG{"   "}PARTY{"   "}RUN
    </>,
  ],
  "design-at-cornell": [
    <P>dac events --upcoming</P>,
    "",
    <>
      <A>FRI</A> 7pm{"  "}figma 101 workshop
    </>,
    <>
      <A>SAT</A> 1pm{"  "}portfolio review
    </>,
    <>
      <A>TUE</A> 6pm{"  "}speaker: product design
    </>,
    <>
      <A>THU</A> 5pm{"  "}design jam <W>★ new</W>
    </>,
    "",
    <D>members 240 · teams 12 · ithaca, ny</D>,
  ],
  "china-delight": [
    <P>delight stats --week</P>,
    "",
    <>
      orders{"   "}<A>▁▂▄▃▅▇▆</A>{"  "}<G>+18%</G>
    </>,
    <>
      revenue{"  "}<A>▂▃▃▅▄▆▇</A>{"  "}<G>+12%</G>
    </>,
    <>
      wait{"     "}<W>▇▆▅▅▃▂▂</W>{"  "}<G>−31%</G>
    </>,
    "",
    <>
      top item{"  "}general tso's <D>×214</D>
    </>,
    <>
      peak{"      "}fri 6–8pm
    </>,
  ],
};
