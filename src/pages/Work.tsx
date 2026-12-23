// Work: two layouts to compare — `ls` (terminal listing) and `index` (editorial list). Toggle with ?v=.
import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router";

type Project = { name: string; slug: string; date: string; des: string; link: string; img: string };

const projects: Project[] = [
  { name: "cornell reviews", slug: "cornell-reviews", date: "2024.oct", des: "hub for students to explore courses freely.", link: "https://www.cureviews.org/", img: "/cureviews.jpg" },
  { name: "zing", slug: "zing", date: "2023.jan", des: "reimagining administration tools with automation.", link: "https://zing-lsc-prod.web.app/", img: "/lsc.jpg" },
  { name: "pupil", slug: "pupil", date: "2022.may", des: "discovering untapped potential with students and mentors.", link: "https://getpupil.com/", img: "/pupil.jpg" },
  { name: "camlmon", slug: "camlmon", date: "2022.mar", des: "recreating pokemon — a childhood classic.", link: "https://github.com/wizhaaa/camlmon", img: "/camlmon.jpg" },
  { name: "d@c", slug: "design-at-cornell", date: "2022.jan", des: "home for all things design at cornell university.", link: "https://www.cudesign.io/", img: "/d@c.jpg" },
  { name: "china delight", slug: "china-delight", date: "2021.may", des: "a modern customer experience coupled with business-facing analytics.", link: "https://www.chinadelightmd.com/", img: "/chinad.jpg" },
];

type View = "ls" | "index";

export default function Work() {
  const [params, setParams] = useSearchParams();
  const view: View = params.get("v") === "index" ? "index" : "ls";

  return (
    <section className={`work2 work2-${view}`}>
      <nav className="view-toggle" aria-label="Layout">
        <span>view:</span>
        {(["ls", "index"] as const).map((v) => (
          <button key={v} type="button" className={v === view ? "is-on" : ""} onClick={() => setParams(v === "ls" ? {} : { v })}>
            {v}
          </button>
        ))}
      </nav>
      {view === "ls" ? <LsView /> : <IndexView />}
    </section>
  );
}

function useTyped(text: string, speed = 45, delay = 250) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const [n, setN] = useState(reduced ? text.length : 0);
  useEffect(() => {
    if (n >= text.length) return;
    const id = setTimeout(() => setN((v) => v + 1), n === 0 ? delay : speed);
    return () => clearTimeout(id);
  }, [n, text, speed, delay]);
  return { shown: text.slice(0, n), done: n >= text.length };
}

function LsView() {
  const { shown, done } = useTyped("ls -la ~/projects");
  const [sel, setSel] = useState(0);
  const p = projects[sel];

  useEffect(() => {
    if (!done) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "ArrowDown" || e.key === "j") {
        e.preventDefault();
        setSel((s) => (s + 1) % projects.length);
      } else if (e.key === "ArrowUp" || e.key === "k") {
        e.preventDefault();
        setSel((s) => (s - 1 + projects.length) % projects.length);
      } else if (e.key === "Enter" && !(document.activeElement instanceof HTMLAnchorElement)) {
        window.open(projects[sel].link, "_blank", "noopener,noreferrer");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [done, sel]);

  return (
    <div className="ls">
      <div className="ls-term">
        <p className="ls-cmd">
          <span className="prompt-user">will@wizhaa</span>
          <span className="prompt-path">:~/.</span>
          <span className="prompt-sigil"> $ </span>
          <span className="prompt-cmd">{shown}</span>
          {!done && <span className="type-caret" />}
        </p>

        <p className={`ls-total ${done ? "is-in" : ""}`}>total {projects.length}</p>
        <ul className="ls-rows">
          {projects.map((proj, i) => (
            <li key={proj.slug} className={done ? "is-in" : ""} style={{ transitionDelay: `${i * 60}ms` }}>
              <a
                href={proj.link}
                target="_blank"
                rel="noreferrer"
                className={`ls-row ${i === sel ? "is-sel" : ""}`}
                onMouseEnter={() => setSel(i)}
                onFocus={() => setSel(i)}
              >
                <span className="ls-perm">drwxr-xr-x</span>
                <span className="ls-date">{proj.date}</span>
                <span className="ls-name">{proj.slug}/</span>
                <span className="ls-des">{proj.des}</span>
              </a>
            </li>
          ))}
        </ul>

        <p className={`ls-help ${done ? "is-in" : ""}`}>
          <span className="ls-help-keys">↑↓ select · ↵ open · </span>
          {projects.length} projects
        </p>
      </div>

      <aside className={`ls-preview ${done ? "is-in" : ""}`} aria-hidden>
        <div className="ls-preview-frame">
          {projects.map((proj, i) => (
            <img key={proj.slug} src={proj.img} alt="" className={i === sel ? "is-on" : ""} />
          ))}
        </div>
        <p className="ls-preview-cap">
          <span className="cta-sigil">$</span> open {p.slug} <span className="cta-flag">↗</span>
        </p>
      </aside>
    </div>
  );
}

function IndexView() {
  const [hover, setHover] = useState<number | null>(null);
  const thumb = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = thumb.current;
    if (!el) return;
    const target = { x: 0, y: 0 };
    const pos = { x: 0, y: 0 };
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      target.x = e.clientX;
      target.y = e.clientY;
    };
    const tick = () => {
      pos.x += (target.x - pos.x) * 0.18;
      pos.y += (target.y - pos.y) * 0.18;
      el.style.transform = `translate(${pos.x + 24}px, ${pos.y - 90}px) rotate(-3deg)`;
      raf = requestAnimationFrame(tick);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="idx">
      <header className="idx-head">
        <h1 className="serif">Selected work</h1>
        <span className="idx-count">({String(projects.length).padStart(2, "0")})</span>
      </header>

      <ol className={`idx-list ${hover !== null ? "has-hover" : ""}`} onMouseLeave={() => setHover(null)}>
        {projects.map((proj, i) => (
          <li key={proj.slug} style={{ animationDelay: `${i * 70}ms` }}>
            <a
              className={`idx-row ${hover === i ? "is-hover" : ""}`}
              href={proj.link}
              target="_blank"
              rel="noreferrer"
              onMouseEnter={() => setHover(i)}
              onFocus={() => setHover(i)}
              onBlur={() => setHover(null)}
            >
              <span className="idx-num">{String(i + 1).padStart(2, "0")}</span>
              <img className="idx-mini" src={proj.img} alt="" />
              <span className="idx-name serif">{proj.name}</span>
              <span className="idx-des">{proj.des}</span>
              <span className="idx-date">{proj.date}</span>
              <span className="idx-arrow" aria-hidden>
                ↗
              </span>
            </a>
          </li>
        ))}
      </ol>

      <div ref={thumb} className={`idx-thumb ${hover !== null ? "is-on" : ""}`} aria-hidden>
        {projects.map((proj, i) => (
          <img key={proj.slug} src={proj.img} alt="" className={i === hover ? "is-on" : ""} />
        ))}
      </div>

      <p className="idx-foot">
        more on <Link to="/info">/info</Link> · source on{" "}
        <a href="https://github.com/wizhaaa" target="_blank" rel="noreferrer">
          github
        </a>
      </p>
    </div>
  );
}
