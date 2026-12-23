// Work: three layouts to compare — `ls` (terminal listing), `index` (editorial list), `grid` (image grid). Toggle with ?v=.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, useSearchParams } from "react-router";
import { CamlBattle } from "./CamlBattle";
import { PupilScene, ZingScene } from "./PixelScenes";
import { previews, shots } from "./workPreviews";
import { Typed, TypewriterProvider, useStarted, useTypewriter, useTypingDone, type Segment } from "../components/Typewriter";

type Project = { name: string; slug: string; date: string; des: string; link: string; img: string };

const projects: Project[] = [
  { name: "china delight", slug: "china-delight", date: "2021.may", des: "a modern customer experience coupled with business-facing analytics.", link: "https://www.chinadelightmd.com/", img: "/chinad.jpg" },
  { name: "cornell reviews", slug: "cornell-reviews", date: "2024.oct", des: "hub for students to explore courses freely.", link: "https://www.cureviews.org/", img: "/cureviews.jpg" },
  { name: "camlmon", slug: "camlmon", date: "2022.mar", des: "recreating pokemon — a childhood classic.", link: "https://github.com/wizhaaa/camlmon", img: "/camlmon.jpg" },
  { name: "pupil", slug: "pupil", date: "2022.may", des: "discovering untapped potential with students and mentors.", link: "https://getpupil.com/", img: "/pupil.jpg" },
  { name: "zing", slug: "zing", date: "2023.jan", des: "reimagining administration tools with automation.", link: "https://zing-lsc-prod.web.app/", img: "/lsc.jpg" },
  { name: "d@c", slug: "design-at-cornell", date: "2022.jan", des: "home for all things design at cornell university.", link: "https://www.cudesign.io/", img: "/d@c.jpg" },
];

type View = "ls" | "index" | "grid";
const VIEWS: View[] = ["ls", "index", "grid"];

export default function Work() {
  const [params, setParams] = useSearchParams();
  const view: View = VIEWS.find((v) => v === params.get("v")) ?? "ls";

  return (
    <section className={`work2 work2-${view}`}>
      <nav className="view-toggle" aria-label="Layout">
        <span>view:</span>
        {VIEWS.map((v) => (
          <button key={v} type="button" className={v === view ? "is-on" : ""} onClick={() => setParams(v === "ls" ? {} : { v })}>
            {v}
          </button>
        ))}
      </nav>
      {view === "ls" ? <LsView /> : view === "index" ? <IndexView /> : <GridView />}
    </section>
  );
}

const SCENES: Record<string, { cmd: string; el: ReactNode }> = {
  camlmon: { cmd: "dune exec ./camlmon.exe", el: <CamlBattle /> },
  zing: { cmd: "zing groups --course CS2110", el: <ZingScene /> },
  pupil: { cmd: "pupil match --subject math", el: <PupilScene /> },
};

const LS_CMD = "ls -la ~/projects";
const LS_SEGMENTS: Segment[] = [
  { id: "cmd", text: LS_CMD, pause: 300, slow: 1.6 },
  ...projects.map((_, i) => ({ id: `r${i}`, text: " ", pause: i === 0 ? 250 : 130, slow: 2 })),
];

function LsView() {
  return (
    <TypewriterProvider segments={LS_SEGMENTS} speed={24.2} scrub={false}>
      <LsBody />
    </TypewriterProvider>
  );
}

function LsRow({ proj, i, sel, onSelect }: { proj: Project; i: number; sel: boolean; onSelect: () => void }) {
  const { progress, starts } = useTypewriter();
  const wasSel = useRef(false);
  const started = progress > starts[`r${i}`];
  return (
    <li className={started ? "is-in" : ""}>
      <a
        href={proj.link}
        target="_blank"
        rel="noreferrer"
        className={`ls-row ${sel ? "is-sel" : ""}`}
        onMouseEnter={onSelect}
        onFocus={onSelect}
        onPointerDown={() => {
          wasSel.current = sel;
        }}
        onClick={(e) => {
          if (!wasSel.current && window.matchMedia("(hover: none)").matches) {
            e.preventDefault();
            onSelect();
          }
        }}
      >
        <span className="ls-perm">drwxr-xr-x</span>
        <span className="ls-date">{proj.date}</span>
        <span className="ls-name">{proj.slug}/</span>
        <span className="ls-des">{proj.des}</span>
      </a>
    </li>
  );
}

function LsBody() {
  const done = useTypingDone();
  const cmdDone = useStarted("r0");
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
    let acc = 0;
    let last = 0;
    let lastStep = 0;
    const onWheel = (e: WheelEvent) => {
      const now = performance.now();
      if (now - last > 250) acc = 0;
      last = now;
      acc += e.deltaY;
      if (Math.abs(acc) < 112 || now - lastStep < 210) return;
      lastStep = now;
      const dir = Math.sign(acc);
      acc = 0;
      setSel((s) => Math.max(0, Math.min(projects.length - 1, s + dir)));
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("wheel", onWheel, { passive: true });
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("wheel", onWheel);
    };
  }, [done, sel]);

  useEffect(() => {
    if (!done) return;
    let touchY: number | null = null;
    let dragged = false;
    const STEP = 44;
    const onTouchStart = (e: TouchEvent) => {
      touchY = e.touches[0].clientY;
      dragged = false;
    };
    const onTouchMove = (e: TouchEvent) => {
      if (touchY === null) return;
      const dy = touchY - e.touches[0].clientY;
      if (!dragged && Math.abs(dy) < 10) return;
      dragged = true;
      e.preventDefault();
      if (Math.abs(dy) >= STEP) {
        const dir = Math.sign(dy);
        touchY -= dir * STEP;
        setSel((s) => Math.max(0, Math.min(projects.length - 1, s + dir)));
      }
    };
    const onTouchEnd = () => {
      touchY = null;
    };
    const onClickCapture = (e: MouseEvent) => {
      if (dragged) {
        e.preventDefault();
        e.stopPropagation();
        dragged = false;
      }
    };
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd);
    window.addEventListener("click", onClickCapture, true);
    return () => {
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("click", onClickCapture, true);
    };
  }, [done]);

  return (
    <div className="ls">
      <div className="ls-term">
        <p className="ls-cmd">
          <span className="prompt-user">will@wizhaa</span>
          <span className="prompt-path">:~/.</span>
          <span className="prompt-sigil"> $ </span>
          <Typed id="cmd" text={LS_CMD} className="prompt-cmd" />
        </p>

        <p className={`ls-total ${cmdDone ? "is-in" : ""}`}>total {projects.length}</p>
        <ul className="ls-rows">
          {projects.map((proj, i) => (
            <LsRow key={proj.slug} proj={proj} i={i} sel={done && i === sel} onSelect={() => setSel(i)} />
          ))}
        </ul>

        <p className={`ls-help ${done ? "is-in" : ""}`}>
          <span className="ls-help-keys">scroll / ↑↓ select · ↵ open · </span>
          <span className="ls-help-touch">drag to browse · tap again to open · </span>
          {projects.length} projects
        </p>
      </div>

      <aside className={`ls-preview ${done ? "is-in" : ""}`}>
        <div className="term">
          <div className="term-bar">
            <span className="term-dots">
              <i />
              <i />
              <i />
            </span>
            <span className="term-tab">~/projects</span>
            <span className="term-tab is-on" key={p.slug}>
              {p.slug}
            </span>
            <span className="term-tab term-new">+</span>
          </div>
          <div className="term-body" key={p.slug}>
            {SCENES[p.slug] ? (
              <>
                <div className="term-line">
                  <span className="t-sigil">$ </span>
                  {SCENES[p.slug].cmd}
                </div>
                {SCENES[p.slug].el}
              </>
            ) : shots[p.slug] ? (
              <>
                <div className="term-line">
                  <span className="t-sigil">$ </span>open https://{shots[p.slug].url}
                </div>
                <img className="term-shot" src={shots[p.slug].src} alt="" />
              </>
            ) : (
              <>
                {(previews[p.slug] ?? []).map((line, i) => (
                  <div key={i} className="term-line" style={{ animationDelay: `${i * 45}ms` }}>
                    {line === "" ? "\u00a0" : line}
                  </div>
                ))}
                <div className="term-line" style={{ animationDelay: `${(previews[p.slug]?.length ?? 0) * 45}ms` }}>
                  <span className="t-sigil">$ </span>
                  <span className="type-caret" />
                </div>
              </>
            )}
          </div>
        </div>
        <p className="ls-preview-cap">
          <a href={p.link} target="_blank" rel="noreferrer">
            <span className="cta-sigil">$</span> open {p.slug} <span className="cta-flag">↗</span>
          </a>
          <span className="cap-des"> · {p.des}</span>
        </p>
      </aside>

      <SideRail sel={sel} shown={done} onSelect={setSel} />
    </div>
  );
}

function SideRail({ sel, shown, onSelect }: { sel: number; shown: boolean; onSelect: (i: number) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const pick = (y: number) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    const t = Math.max(0, Math.min(1, (y - r.top) / r.height));
    onSelect(Math.min(projects.length - 1, Math.floor(t * projects.length)));
  };
  const pct = ((sel + 1) / projects.length) * 100;
  return (
    <div
      ref={ref}
      className={`side-rail ${shown ? "is-in" : ""}`}
      role="slider"
      aria-label="Project"
      aria-valuemin={1}
      aria-valuemax={projects.length}
      aria-valuenow={sel + 1}
      aria-valuetext={projects[sel].name}
      tabIndex={-1}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        pick(e.clientY);
      }}
      onPointerMove={(e) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) pick(e.clientY);
      }}
    >
      <span className="side-rail-track" />
      <span className="side-rail-fill" style={{ height: `${pct}%` }} />
      <span className="side-rail-thumb" style={{ top: `${pct}%` }} />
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

function GridView() {
  const [hover, setHover] = useState<number | null>(null);
  return (
    <div className="grid">
      <header className="grid-head">
        <span className="prompt-user">~/projects</span>
        <span className="grid-glob">/*.jpg</span>
        <span className="idx-count">({String(projects.length).padStart(2, "0")})</span>
      </header>
      <ul className={`grid-cards ${hover !== null ? "has-hover" : ""}`} onMouseLeave={() => setHover(null)}>
        {projects.map((proj, i) => (
          <li key={proj.slug} style={{ animationDelay: `${i * 60}ms` }}>
            <a
              className={`grid-card ${hover === i ? "is-hover" : ""}`}
              href={proj.link}
              target="_blank"
              rel="noreferrer"
              onMouseEnter={() => setHover(i)}
              onFocus={() => setHover(i)}
              onBlur={() => setHover(null)}
            >
              <div className="grid-thumb">
                <img src={proj.img} alt="" loading="lazy" />
              </div>
              <div className="grid-meta">
                <span className="grid-name serif">{proj.name}</span>
                <span className="grid-date">{proj.date}</span>
              </div>
              <p className="grid-des">{proj.des}</p>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
