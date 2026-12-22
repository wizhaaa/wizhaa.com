import { useCallback, useState } from "react";
import GlowField from "../components/GlowField";
import TypedPrompt from "../components/TypedPrompt";

/** Experiment page: terminal intro, "currently" status, cursor glow, waving memoji. */
export default function Info() {
  const [ready, setReady] = useState(false);
  const [waving, setWaving] = useState(false);
  const done = useCallback(() => setReady(true), []);
  const wave = { onMouseEnter: () => setWaving(true), onMouseLeave: () => setWaving(false), onFocus: () => setWaving(true), onBlur: () => setWaving(false) };

  return (
    <>
      <GlowField />
      <section className="hero">
        <div className="hero-copy info-copy">
          <TypedPrompt command="whoami" onDone={done} />

          <div className={`reveal ${ready ? "is-in" : ""}`}>
            <h1 className="hero-title serif">
              <span className="underline">Will Zhang</span> is a developer, engineer, &amp; student
              based on the East Coast.
            </h1>

            <p className="currently">
              <span className="status-dot" />
              currently building governance for the cloud
            </p>

            <p className="hero-meta">
              BA Computer Science &amp; Economics
              <br />
              <a href="https://www.cornell.edu/" target="_blank" rel="noreferrer">
                @Cornell University
              </a>
            </p>

            <a className="pill" href="https://www.linkedin.com/in/notwz/" target="_blank" rel="noreferrer" {...wave}>
              connect _&gt;
            </a>
          </div>
        </div>

        <div className="hero-stage">
          <img className={`memoji ${waving ? "is-hidden" : ""}`} src="/memoji.gif" alt="Will's memoji" draggable={false} />
          <img className={`memoji memoji-wave ${waving ? "is-shown" : ""}`} src="/memoji_wave.png" alt="" draggable={false} />
        </div>
      </section>
    </>
  );
}
