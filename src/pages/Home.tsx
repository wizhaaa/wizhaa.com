import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { FOOTER_SLOT_ID } from "../components/Footer";
import { useSearchParams } from "react-router";
import GlowField from "../components/GlowField";
import { ProgressRail, Typed, TypewriterControls, TypewriterProvider, useStarted, useTypingDone, type Segment } from "../components/Typewriter";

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
  // the opening ("whoami" … "is a developer") types slower (~53ms/char), the rest at ~24ms/char
  { id: "cmd", text: T.cmd, pause: 600, slow: 2.18 },
  { id: "name", text: T.name, pause: 450, slow: 2.18 },
  { id: "rest1", text: T.rest1, slow: 2.18 },
  { id: "rest2", text: T.rest2, pause: 120 },
  { id: "now", text: T.now, pause: 350 },
  { id: "degree", text: T.degree, pause: 250 },
  { id: "school", text: T.school, pause: 120 },
];

/** Home: everything types out like a terminal session. ?speed=<ms per char>, ?btn=cmd|ghost|pill. */
export default function Home() {
  const [params] = useSearchParams();
  const speed = Number(params.get("speed")) || 24.2; // ms per char
  const btn = (params.get("btn") ?? "cmd") as Btn;
  /** progress-bar experiments: ?bar=footer (default) | bottom | side */
  const bar = (params.get("bar") ?? "footer") as Bar;

  return (
    <>
      <GlowField />
      <TypewriterProvider segments={SEGMENTS} speed={speed}>
        <HomeBody btn={btn} bar={bar} />
      </TypewriterProvider>
    </>
  );
}

const LINKEDIN = "https://www.linkedin.com/in/notwz/";
const MAX_INPUT = 10;

type Stage = "input" | "confirm" | "result";

/**
 * `$ connect --linkedin <input>█`
 * - The `$ connect --linkedin` part is a plain link: click/tap opens LinkedIn.
 * - To its right is an input area (up to 10 chars). Desktop: just start typing.
 *   Mobile: tap that area — an invisible <input> brings up the keyboard.
 * - Enter asks `open linkedin? (Y/n)`; Enter (default yes), y, ye or yes opens it.
 */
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
      return; // keep asking
    }
    setStage("result");
  };

  // Desktop: type anywhere on the page (when nothing else has focus).
  useEffect(() => {
    if (!active || stage === "result") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const el = document.activeElement;
      if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) return; // the field handles itself
      if (e.key === "Enter" && el instanceof HTMLAnchorElement) return; // native link activation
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

  // after showing the result, reset to a fresh prompt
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
          {/* invisible real input — gives mobile a keyboard; desktop can use it too */}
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
      {/* reply line: space is always reserved so the layout never jumps */}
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

/**
 * While the intro plays, the playback controls sit in a gap in the middle of
 * the footer's top line. When it finishes they fade out, unmount, and the
 * line closes back up (the footer animates the gap to 0).
 */
function FooterControls({ done }: { done: boolean }) {
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  const [mounted, setMounted] = useState(!done);

  useEffect(() => setSlot(document.getElementById(FOOTER_SLOT_ID)), []);
  useEffect(() => {
    if (!done) {
      setMounted(true);
      return;
    }
    const id = setTimeout(() => setMounted(false), 450); // let the fade finish first
    return () => clearTimeout(id);
  }, [done]);

  if (!slot || !mounted) return null;
  return createPortal(<TypewriterControls className={done ? "is-leaving" : ""} />, slot);
}

/** Connect-button experiments: ?btn=cmd (default) | ghost | pill (original). */
type Btn = "cmd" | "ghost" | "pill";

type Bar = "footer" | "bottom" | "side";

function HomeBody({ btn, bar }: { btn: Btn; bar: Bar }) {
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
      {bar === "footer" ? <FooterControls done={done} /> : <ProgressRail orientation={bar} hidden={done} />}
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
        <img className="memoji" src="/memoji.webp" alt="Will's memoji" draggable={false} />
      </div>
    </section>
  );
}
