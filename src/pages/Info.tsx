import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router";
import GlowField from "../components/GlowField";
import { Typed, TypewriterProvider, useStarted, useTypingDone, type Segment } from "../components/Typewriter";

const T = {
  cmd: "whoami",
  name: "Will Zhang",
  rest: " is a developer, engineer, & student based on the East Coast.",
  now: "currently building governance for the cloud @ aws",
  degree: "BA Computer Science & Economics",
  school: "@Cornell University",
};

const SEGMENTS: Segment[] = [
  { id: "cmd", text: T.cmd, pause: 600 },
  { id: "name", text: T.name, pause: 450 },
  { id: "rest", text: T.rest },
  { id: "now", text: T.now, pause: 350 },
  { id: "degree", text: T.degree, pause: 250 },
  { id: "school", text: T.school, pause: 120 },
];

/** Experiment page: everything types out like a terminal session. ?speed=<ms per char>, ?btn=cmd|ghost|pill. */
export default function Info() {
  const [params] = useSearchParams();
  const speed = Number(params.get("speed")) || 22;
  const btn = (params.get("btn") ?? "cmd") as Btn;

  return (
    <>
      <GlowField />
      <TypewriterProvider segments={SEGMENTS} speed={speed}>
        <InfoBody btn={btn} />
      </TypewriterProvider>
    </>
  );
}

const LINKEDIN = "https://www.linkedin.com/in/notwz/";
const MAX_INPUT = 10;

/**
 * `$ connect --linkedin ░░░░░░░░░░█  ↵` — once the intro finishes, visitors can
 * type (up to 10 chars) right on this line; Enter opens LinkedIn.
 */
function ConnectPrompt({ active }: { active: boolean }) {
  const [input, setInput] = useState("");
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const el = document.activeElement;
      if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) return;
      const onLink = ref.current?.closest("a") === el;
      if (e.key === "Enter") {
        if (onLink) return; // native link activation already handles it
        e.preventDefault();
        window.open(LINKEDIN, "_blank", "noopener,noreferrer");
        setInput("");
      } else if (e.key === "Backspace") {
        e.preventDefault();
        setInput((v) => v.slice(0, -1));
      } else if (e.key === "Escape") {
        setInput("");
      } else if (e.key.length === 1) {
        e.preventDefault();
        setInput((v) => (v.length < MAX_INPUT ? v + e.key : v));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active]);

  return (
    <span ref={ref} className="cta-line">
      <span className="cta-sigil">$</span> connect <span className="cta-flag">--linkedin</span>
      {input && <span className="cta-input"> {input}</span>}
      <span className="type-caret is-idle cta-caret" aria-hidden />
      <span className="cta-enter" aria-hidden>
        ↵
      </span>
    </span>
  );
}

/** Connect-button experiments: ?btn=cmd (default) | ghost | pill (original). */
type Btn = "cmd" | "ghost" | "pill";

function InfoBody({ btn }: { btn: Btn }) {
  const nowStarted = useStarted("now");
  const done = useTypingDone();

  return (
    <section className="hero">
      <div className="hero-copy info-copy">
        <p className="prompt">
          <span className="prompt-user">will@wizhaa</span>
          <span className="prompt-path">:~/.</span>
          <span className="prompt-sigil"> $ </span>
          <Typed id="cmd" text={T.cmd} className="prompt-cmd" />
        </p>

        <h1 className="hero-title serif">
          <Typed id="name" text={T.name} typedClassName="underline" />
          <Typed id="rest" text={T.rest} />
        </h1>

        <p className="currently">
          <span className={`status-dot ${nowStarted ? "" : "is-off"}`} />
          <Typed id="now" text={T.now} />
        </p>

        <p className="hero-meta">
          <Typed id="degree" text={T.degree} />
          <br />
          <a href="https://www.cornell.edu/" target="_blank" rel="noreferrer">
            <Typed id="school" text={T.school} />
          </a>
        </p>

        <a
          className={`${btn === "pill" ? "pill" : `cta cta-${btn}`} pill-reveal ${done ? "is-in" : ""}`}
          href="https://www.linkedin.com/in/notwz/"
          target="_blank"
          rel="noreferrer"
        >
          {btn === "cmd" ? (
            <ConnectPrompt active={done} />
          ) : (
            <>connect _&gt;</>
          )}
        </a>
      </div>

      <div className="hero-stage">
        <img className="memoji" src="/memoji.gif" alt="Will's memoji" draggable={false} />
      </div>
    </section>
  );
}
