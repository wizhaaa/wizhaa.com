// Home: a typed terminal intro (see Typewriter) with an interactive `connect --linkedin` prompt.
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { ProgressRail, Typed, TypewriterProvider, useStarted, useTypingDone, type Segment } from "../components/Typewriter";
import { useSeo } from "../components/useSeo";

const T = {
  cmd: "whoami",
  name: "Will Zhang",
  rest1: " is a developer",
  rest2: ", engineer, & student.",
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

const QUICK = [
  { cmd: "ls", arg: "projects", to: "/work" },
  { cmd: "cat", arg: "about.md", to: "/info" },
  { cmd: "open", arg: "resume.pdf", to: "/resume" },
  { cmd: "mail", arg: "will", to: "/connect" },
];

// Typed commands the prompt understands; the quick row's full forms plus short aliases.
const COMMANDS: Record<string, string> = Object.fromEntries(
  QUICK.flatMap((q) => [
    [`${q.cmd} ${q.arg}`, q.to],
    [q.cmd, q.to],
    [q.to.slice(1), q.to],
  ])
    .concat([["projects", "/work"], ["ls ~/projects", "/work"], ["about", "/info"], ["email", "/connect"]])
    .concat(
      // `cd <dir>` and `cd ~/<dir>` for every page.
      [["projects", "/work"], ["work", "/work"], ["info", "/info"], ["about", "/info"], ["resume", "/resume"], ["connect", "/connect"]].flatMap(
        ([dir, to]) => [[`cd ${dir}`, to], [`cd ~/${dir}`, to], [`cd ${dir}/`, to]],
      ),
    ),
);
// The prompt starts prefilled with this; typing replaces it, backspace edits it.
const DEFAULT_CMD = "connect --linkedin";
const LINKEDIN_CMDS = new Set([DEFAULT_CMD, "linkedin", "connect linkedin"]);
// Ghost-text completions, in priority order (first prefix match wins).
const SUGGEST = [
  ...QUICK.map((q) => `${q.cmd} ${q.arg}`),
  "cd projects", "cd work", "cd info", "cd resume", "cd connect",
  "projects", "work", "info", "about", "resume", DEFAULT_CMD, "linkedin", "email",
];
const suggest = (typed: string) => {
  const t = typed.toLowerCase();
  if (!t.trim()) return "";
  const hit = SUGGEST.find((c) => c.startsWith(t) && c.length > t.length);
  return hit ? hit.slice(t.length) : "";
};
const MAX_INPUT = Math.max(DEFAULT_CMD.length, ...Object.keys(COMMANDS).map((k) => k.length));

function QuickCommands({ active }: { active: boolean }) {
  return (
    <nav className={`quick pill-reveal ${active ? "is-in" : ""}`} aria-label="Quick commands">
      <span className="quick-label">try:</span>
      {QUICK.map((q) => (
        <Link key={q.to} className="quick-cmd" to={q.to}>
          {q.cmd} <span className="quick-arg">{q.arg}</span>
        </Link>
      ))}
    </nav>
  );
}

type Stage = "input" | "confirm" | "result";

function ConnectPrompt({ active }: { active: boolean }) {
  const [input, setInput] = useState("");
  const [edited, setEdited] = useState(false);
  const [answer, setAnswer] = useState("");
  const [stage, setStage] = useState<Stage>("input");
  const [result, setResult] = useState("");
  const fieldRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const max = stage === "input" ? MAX_INPUT : 3;
  const value = stage === "input" ? input : answer;
  const setValue = (v: string) => {
    if (stage === "input") {
      setEdited(true);
      setInput(v.slice(0, max));
    } else setAnswer(v.slice(0, max));
  };
  // Backspace on the untouched prefill starts editing it instead of a blank line.
  const ghost = stage === "input" && edited ? suggest(input) : "";
  // Tab / → accepts the ghost completion; returns whether it did.
  const complete = () => {
    if (!ghost) return false;
    setValue(input + ghost);
    return true;
  };
  const backspace = () => setValue(stage === "input" && !edited ? "" : value.slice(0, -1));

  const reset = () => {
    setStage("input");
    setInput("");
    setEdited(false);
    setAnswer("");
    setResult("");
  };

  const submit = () => {
    if (stage === "input") {
      const cmd = edited ? input.trim().toLowerCase().replace(/\s+/g, " ") : DEFAULT_CMD;
      if (!cmd) {
        reset();
        return;
      }
      if (LINKEDIN_CMDS.has(cmd)) {
        setStage("confirm");
        return;
      }
      const to = COMMANDS[cmd];
      if (!to) {
        setResult(`command not found: ${cmd.split(" ")[0]}`);
        setStage("result");
        fieldRef.current?.blur();
        return;
      }
      setResult(`cd ~${to}…`);
      setStage("result");
      fieldRef.current?.blur();
      setTimeout(() => navigate(to), 350);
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
      if ((e.key === "Tab" || e.key === "ArrowRight") && complete()) {
        e.preventDefault();
      } else if (e.key === "Enter") {
        e.preventDefault();
        submit();
      } else if (e.key === "Escape") {
        reset();
      } else if (e.key === "Backspace") {
        e.preventDefault();
        backspace();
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
        {edited ? (
          <span className="cta-sigil">$</span>
        ) : (
          <a className="cta-cmd" href={LINKEDIN} target="_blank" rel="noreferrer">
            <span className="cta-sigil">$</span> connect <span className="cta-flag">--linkedin</span>
          </a>
        )}
        <label className="cta-field">
          <span className="cta-input">{edited ? input : ""}</span>
          {caretOnLine && <span className={`type-caret is-idle cta-caret ${ghost ? "is-bar" : ""}`} aria-hidden />}
          {ghost && <span className="cta-suggest" aria-hidden>{ghost}</span>}
          <input
            ref={fieldRef}
            className="cta-field-input"
            aria-label="Type a message, then press enter"
            value={stage === "input" && !edited ? "" : value}
            disabled={!active || stage === "result"}
            maxLength={max}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            enterKeyHint="go"
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => {
              if ((e.key === "Tab" || e.key === "ArrowRight") && complete()) {
                e.preventDefault();
              } else if (e.key === "Enter") {
                e.preventDefault();
                submit();
              } else if (e.key === "Backspace" && stage === "input" && !edited) {
                e.preventDefault();
                backspace();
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
          <>
            <ConnectPrompt active={done} />
            <QuickCommands active={done} />
          </>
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
