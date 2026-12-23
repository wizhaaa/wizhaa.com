// Info: short bio, what I'm up to now, a timeline, and where to find me.
import { Link } from "react-router";
import { socials } from "../components/Footer";

const now = [
  "shipping AWS Assurance — multi-cloud compliance, launched at re:Invent",
  "rebuilding this site (you're looking at it)",
];

const offline = ["editing videos", "the gym", "gaming", "tv"];

const currently: [string, string, string?][] = [
  ["watching", "Sunshine Through the Rain"],
  ["reading", "Norwegian Wood", "Haruki Murakami"],
];

const timeline: [string, string, string][] = [
  ["2025 —", "Software Engineer", "Amazon Web Services"],
  ["2024", "SWE Intern · CloudTrail", "Amazon Web Services"],
  ["2024", "SWE Intern · risk analytics", "Millennium Management"],
  ["2023", "Research Assistant · NLP/FinTech", "Yonsei University"],
  ["2022 — 24", "President", "ACSU @ Cornell"],
  ["2021 — 23", "Software Developer", "Design Tech Initiative"],
  ["2021 — 25", "BA CS & Economics", "Cornell University"],
];

export default function Info() {
  return (
    <section className="info">
      <p className="ls-cmd r-cmd">
        <span className="prompt-user">will@wizhaa</span>
        <span className="prompt-path">:~/.</span>
        <span className="prompt-sigil"> $ </span>
        <span className="prompt-cmd">cat about.txt</span>
      </p>

      <div className="info-grid">
        <div className="info-main">
          <h1 className="info-lede">
            hi, i'm will — a software engineer at <span className="accent">AWS</span> building cloud governance and
            compliance at scale.
          </h1>
          <p className="info-body">
            I studied Computer Science and Economics at Cornell, and I like work that sits where large-scale systems
            meet real people: data pipelines moving billions of events, tools that make compliance less painful, and
            products students actually use. Based on the East Coast, between NYC and DC.
          </p>

          <div className="r-block">
            <h2 className="r-h">now</h2>
            <ul className="r-points">
              {now.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          </div>

          <div className="info-links">
            <Link className="r-btn is-primary" to="/work">
              <span className="cta-sigil">$</span> ls ~/projects
            </Link>
            <Link className="r-btn" to="/resume">
              resume
            </Link>
            {socials.map(({ href, label, Icon }) => (
              <a key={label} className="r-btn is-icon" href={href} target="_blank" rel="noreferrer" aria-label={label}>
                <Icon size={15} />
              </a>
            ))}
          </div>
        </div>

        <div className="info-mid">
          <figure className="info-photo">
            <img src="/me.webp" alt="Will crouching in a grassy field next to a grazing white horse" width={900} height={1200} />
          </figure>
          <h2 className="r-h info-h">off the clock</h2>
          <p className="r-tags">
            {offline.map((o) => (
              <span key={o}>{o}</span>
            ))}
          </p>
          <dl className="info-cur">
            {currently.map(([k, title, by]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>
                  <em>{title}</em>
                  {by && <span className="tl-where"> — {by}</span>}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <aside className="info-side">
          <h2 className="r-h">timeline</h2>
          <ol className="tl">
            {timeline.map(([when, what, where]) => (
              <li key={when + where} className="tl-row">
                <span className="tl-when">{when}</span>
                <span className="tl-what">
                  {what}
                  <span className="tl-where">{where}</span>
                </span>
              </li>
            ))}
          </ol>

        </aside>
      </div>
    </section>
  );
}
