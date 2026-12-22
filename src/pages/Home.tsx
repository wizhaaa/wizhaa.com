import { lazy, Suspense } from "react";

const MemojiCanvas = lazy(() => import("../three/MemojiCanvas"));

export default function Home() {
  return (
    <section className="hero">
      <div className="hero-copy">
        <h1 className="hero-title serif">
          <span className="underline">Will Zhang</span> is a developer, engineer, &amp; student
          based on the East Coast.
        </h1>
        <p className="hero-meta">
          BA Computer Science &amp; Economics
          <br />
          <a href="https://www.cornell.edu/" target="_blank" rel="noreferrer">
            @Cornell University
          </a>
        </p>
        <a className="pill" href="https://www.linkedin.com/in/notwz/" target="_blank" rel="noreferrer">
          connect _&gt;
        </a>
      </div>

      <div className="hero-stage">
        <Suspense fallback={<img className="stage-fallback" src="/memoji_smile.png" alt="" />}>
          <MemojiCanvas />
        </Suspense>
        <span className="stage-hint">drag to spin · tap to wink</span>
      </div>
    </section>
  );
}
