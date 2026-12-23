// Work: `ls -la ~/projects` listing with a terminal-tab preview of the selected project.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { CamlBattle } from "./CamlBattle";
import { previews, shots } from "./workPreviews";
import { Typed, TypewriterProvider, useStarted, useTypewriter, useTypingDone, type Segment } from "../components/Typewriter";
import { useSeo } from "../components/useSeo";

type Project = { name: string; slug: string; date: string; des: string; link: string };

const projects: Project[] = [
  { name: "china delight", slug: "china-delight", date: "2021.may", des: "a modern customer experience coupled with business-facing analytics.", link: "https://www.chinadelightmd.com/" },
  { name: "cornell reviews", slug: "cornell-reviews", date: "2024.oct", des: "hub for students to explore courses freely.", link: "https://www.cureviews.org/" },
  { name: "camlmon", slug: "camlmon", date: "2022.mar", des: "recreating pokemon — a childhood classic.", link: "https://github.com/wizhaaa/camlmon" },
  { name: "pupil", slug: "pupil", date: "2022.may", des: "discovering untapped potential with students and mentors.", link: "https://getpupil.com/" },
  { name: "zing", slug: "zing", date: "2023.jan", des: "reimagining administration tools with automation.", link: "https://zing-lsc-prod.web.app/" },
  { name: "d@c", slug: "design-at-cornell", date: "2022.jan", des: "home for all things design at cornell university.", link: "https://www.cudesign.io/" },
  { name: "chess ai", slug: "chess-ai", date: "2024.may", des: "a browser chess engine you can play against or watch play itself.", link: "https://chess-ai-one.vercel.app/" },
  { name: "shmood board", slug: "shmood-board", date: "2024.jan", des: "react drag-and-drop mood board library, published on npm.", link: "https://www.npmjs.com/package/shmood-dnd-board" },
  { name: "millennium var", slug: "millennium-var", date: "2024.mar", des: "full-stack value-at-risk analytics for portfolio risk.", link: "https://github.com/wizhaaa/millenium-var" },
  { name: "stereo vision", slug: "stereo-vision", date: "2024.mar", des: "depth from images — ncc stereo matching and photometric stereo.", link: "https://github.com/wizhaaa/computervision-stereo-project1" },
];

export default function Work() {
  useSeo({ title: "Projects — Will Zhang", description: "Projects by Will Zhang: China Delight, Cornell Reviews, Camlmon, Pupil, Zing, Design @ Cornell, Chess AI, Shmood Board, and more.", path: "/work" });
  return (
    <section className="work2">
      <LsView />
    </section>
  );
}

const SCENES: Record<string, { cmd: string; el: ReactNode }> = {
  camlmon: { cmd: "dune exec ./camlmon.exe", el: <CamlBattle /> },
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
    if (done) document.querySelector(".ls-row.is-sel")?.scrollIntoView({ block: "nearest" });
  }, [done, sel]);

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
          {done && <span className="type-caret is-idle prompt-caret" />}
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
