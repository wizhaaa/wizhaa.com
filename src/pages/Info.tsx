import { useState } from "react";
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

/** Experiment page: everything types out like a terminal session. ?speed=<ms per char> to tune. */
export default function Info() {
  const [params] = useSearchParams();
  const speed = Number(params.get("speed")) || 22;

  return (
    <>
      <GlowField />
      <TypewriterProvider segments={SEGMENTS} speed={speed}>
        <InfoBody />
      </TypewriterProvider>
    </>
  );
}

function InfoBody() {
  const [waving, setWaving] = useState(false);
  const nowStarted = useStarted("now");
  const done = useTypingDone();
  const wave = {
    onMouseEnter: () => setWaving(true),
    onMouseLeave: () => setWaving(false),
    onFocus: () => setWaving(true),
    onBlur: () => setWaving(false),
  };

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
          className={`pill pill-reveal ${done ? "is-in" : ""}`}
          href="https://www.linkedin.com/in/notwz/"
          target="_blank"
          rel="noreferrer"
          {...wave}
        >
          connect _&gt;
        </a>
      </div>

      <div className="hero-stage">
        <img className={`memoji ${waving ? "is-hidden" : ""}`} src="/memoji.gif" alt="Will's memoji" draggable={false} />
        <img className={`memoji memoji-wave ${waving ? "is-shown" : ""}`} src="/memoji_wave.png" alt="" draggable={false} />
      </div>
    </section>
  );
}
