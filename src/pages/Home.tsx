// Home: a typed terminal intro (see Typewriter) with an interactive `connect --linkedin` prompt.
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router";
import { ProgressRail, Typed, TypewriterProvider, useStarted, useTypingDone, type Segment } from "../components/Typewriter";
import { useSeo } from "../components/useSeo";

const T = {
  cmd: "whoami",
  name: "Will Zhang",
  rest1: " is a developer",
  rest2: ", engineer, & student based on the East Coast.",
  now: "currently building governance for the cloud @ aws",
  degree: "BA Computer Science & Economics",
  school: "@Cornell University",
};

const SEGMENTS: Segment[] = [

  { id: "cmd", text: T.cmd, pause: 600, slow: 2.18 },
  { id: "name", text: T.name, pause: 450, slow: 2.18 },
  { id: "rest1", text: T.rest1, slow: 2.18 },
  { id: "rest2", text: T.rest2, pause: 120 },
  { id: "now", text: T.now, pause: 350 },
  { id: "degree", text: T.degree, pause: 250 },
  { id: "school", text: T.school, pause: 120 },
];

export default function Home() {
  useSeo({ title: "Will Zhang — Software Engineer at AWS", description: "Will Zhang is a software engineer at AWS building cloud governance and compliance at scale. Cornell CS & Economics, based in NYC/DC.", path: "/" });
  const [params] = useSearchParams();
  const speed = Number(params.get("speed")) || 24.2;
  const btn = (params.get("btn") ?? "cmd") as Btn;

  return (
    <>
      <TypewriterProvider segments={SEGMENTS} speed={speed}>
        <HomeBody btn={btn} />
      </TypewriterProvider>
    </>
  );
}

const LINKEDIN = "https://www.linkedin.com/in/notwz/";
const MAX_INPUT = 10;

type Stage = "input" | "confirm" | "result";

function ConnectPrompt({ active }: { active: boolean }) {
  const [input, setInput] = useState("");
  const [answer, setAnswer] = useState("");
  const [stage, setStage] = useState<Stage>("input");
  const [result, setResult] = useState("");
  const fieldRef = useRef<HTMLInputElement>(null);

  const max = stage === "input" ? MAX_INPUT : 3;
  const value = stage === "input" ? input : answer;
  const setValue = (v: string) => (stage === "input" ? setInput : setAnswer)(v.slice(0, max));

  const reset = () => {
    setStage("input");
    setInput("");
    setAnswer("");
    setResult("");
  };

  const submit = () => {
    if (stage === "input") {
      setStage("confirm");
      return;
    }
    if (stage !== "confirm") return;
    const a = answer.trim().toLowerCase();
    if (a === "" || a === "y" || a === "ye" || a === "yes") {
      window.open(LINKEDIN, "_blank", "noopener,noreferrer");
      setResult("opening linkedin…");
      fieldRef.current?.blur();
    } else if (a === "n" || a === "no") {
      setResult("aborted.");
      fieldRef.current?.blur();
    } else {
      setAnswer("");
      return;
    }
    setStage("result");
  };

  useEffect(() => {
    if (!active || stage === "result") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const el = document.activeElement;
      if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) return;
      if (e.key === "Enter" && el instanceof HTMLAnchorElement) return;
      if (e.key === "Enter") {
        e.preventDefault();
        submit();
      } else if (e.key === "Escape") {
        reset();
      } else if (e.key === "Backspace") {
        e.preventDefault();
        setValue(value.slice(0, -1));
      } else if (e.key.length === 1) {
        e.preventDefault();
        setValue(value + e.key);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  useEffect(() => {
    if (stage !== "result") return;
    const id = setTimeout(reset, 1800);
    return () => clearTimeout(id);
  }, [stage]);

  const caretOnLine = stage === "input";
  return (
    <div className={`cta cta-cmd-wrap pill-reveal ${active ? "is-in" : ""}`}>
      <div className="cta-line">
        <a className="cta-cmd" href={LINKEDIN} target="_blank" rel="noreferrer">
          <span className="cta-sigil">$</span> connect <span className="cta-flag">--linkedin</span>
        </a>
        <label className="cta-field">
          <span className="cta-input">{input}</span>
          {caretOnLine && <span className="type-caret is-idle cta-caret" aria-hidden />}
          <input
            ref={fieldRef}
            className="cta-field-input"
            aria-label="Type a message, then press enter"
            value={value}
            disabled={!active || stage === "result"}
            maxLength={max}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            enterKeyHint="go"
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                submit();
              } else if (e.key === "Escape") {
                reset();
              }
            }}
          />
        </label>
      </div>
      <p className={`cta-reply ${stage === "input" ? "is-empty" : ""}`} aria-live="polite">
        {stage === "result" ? (
          <span className="cta-result">{result}</span>
        ) : (
          <>
            open linkedin? <span className="cta-flag">(Y/n)</span> <span className="cta-input">{answer}</span>
            {stage === "confirm" && <span className="type-caret is-idle cta-caret" aria-hidden />}
          </>
        )}
      </p>
    </div>
  );
}

type Btn = "cmd" | "ghost" | "pill";

function HomeBody({ btn }: { btn: Btn }) {
  const nowStarted = useStarted("now");
  const done = useTypingDone();

  return (
    <section className="hero">
      <div className={`tw-dock ${done ? "is-done" : ""}`}>
        <p className="skip-hint" aria-hidden>
          <span className="skip-touch">tap to skip</span>
          <span className="skip-mouse">
            click or press any key to skip<span className="skip-scrub"> · scroll to scrub</span>
          </span>
        </p>
      </div>
      <ProgressRail hidden={done} />
      <div className="hero-copy info-copy">
        <p className="prompt">
          <span className="prompt-user">will@wizhaa</span>
          <span className="prompt-path">:~/.</span>
          <span className="prompt-sigil"> $ </span>
          <Typed id="cmd" text={T.cmd} className="prompt-cmd" />
        </p>

        <h1 className="hero-title serif">
          <Typed id="name" text={T.name} typedClassName="underline" />
          <Typed id="rest1" text={T.rest1} />
          <Typed id="rest2" text={T.rest2} />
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
        <img className="memoji" src="/memoji.webp" alt="Will's memoji" width={385} height={457} fetchPriority="high" draggable={false} />
      </div>
    </section>
  );
}
