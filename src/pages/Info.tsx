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

type Stage = "input" | "confirm" | "result";

/**
 * `$ connect --linkedin <input>█` — once the intro finishes, visitors can type
 * (up to 10 chars). Enter asks `open linkedin? (y/n)`; yes opens it.
 */
function ConnectPrompt({ active }: { active: boolean }) {
  const [input, setInput] = useState("");
  const [answer, setAnswer] = useState("");
  const [stage, setStage] = useState<Stage>("input");
  const [result, setResult] = useState("");
  const linkRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    if (!active || stage === "result") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const el = document.activeElement;
      if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) return;
      if (e.key === "Enter" && el === linkRef.current) return; // native link activation

      const edit = stage === "input" ? setInput : setAnswer;
      const max = stage === "input" ? MAX_INPUT : 3;

      if (e.key === "Enter") {
        e.preventDefault();
        if (stage === "input") {
          setStage("confirm");
          return;
        }
        const a = answer.trim().toLowerCase();
        if (a === "y" || a === "ye" || a === "yes") {
          window.open(LINKEDIN, "_blank", "noopener,noreferrer");
          setResult("opening linkedin…");
        } else if (a === "n" || a === "no") {
          setResult("aborted.");
        } else {
          setAnswer("");
          return; // keep asking
        }
        setStage("result");
      } else if (e.key === "Escape") {
        setStage("input");
        setInput("");
        setAnswer("");
      } else if (e.key === "Backspace") {
        e.preventDefault();
        edit((v) => v.slice(0, -1));
      } else if (e.key.length === 1) {
        e.preventDefault();
        edit((v) => (v.length < max ? v + e.key : v));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, stage, answer]);

  // after showing the result, reset to a fresh prompt
  useEffect(() => {
    if (stage !== "result") return;
    const id = setTimeout(() => {
      setStage("input");
      setInput("");
      setAnswer("");
      setResult("");
    }, 1800);
    return () => clearTimeout(id);
  }, [stage]);

  return (
    <div className={`cta cta-cmd-wrap pill-reveal ${active ? "is-in" : ""}`}>
      <a ref={linkRef} className="cta-cmd" href={LINKEDIN} target="_blank" rel="noreferrer">
        <span className="cta-sigil">$</span> connect <span className="cta-flag">--linkedin</span>{" "}
        <span className="cta-input">{input}</span>
        {stage === "input" && <span className="type-caret is-idle cta-caret" aria-hidden />}
      </a>
      {/* reply line: space is always reserved so the layout never jumps */}
      <p className={`cta-reply ${stage === "input" ? "is-empty" : ""}`} aria-live="polite">
        {stage === "result" ? (
          <span className="cta-result">{result}</span>
        ) : (
          <>
            open linkedin? <span className="cta-flag">(y/n)</span> <span className="cta-input">{answer}</span>
            {stage === "confirm" && <span className="type-caret is-idle cta-caret" aria-hidden />}
          </>
        )}
      </p>
    </div>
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

        {btn === "cmd" ? (
          <ConnectPrompt active={done} />
        ) : (
          <a
            className={`${btn === "pill" ? "pill" : `cta cta-${btn}`} pill-reveal ${done ? "is-in" : ""}`}
            href={LINKEDIN}
            target="_blank"
            rel="noreferrer"
          >
            connect _&gt;
          </a>
        )}
      </div>

      <div className="hero-stage">
        <img className="memoji" src="/memoji.gif" alt="Will's memoji" draggable={false} />
      </div>
    </section>
  );
}
