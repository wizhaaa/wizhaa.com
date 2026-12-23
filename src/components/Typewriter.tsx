import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

/**
 * One shared typing timeline for a page. Each <Typed> claims a slice of it
 * (in declaration order via `segments`), so text types out block by block.
 * Untyped text is rendered invisibly, so the layout never jumps.
 */
export type Segment = {
  id: string;
  text: string;
  /** ms to wait before this segment starts */
  pause?: number;
  /** per-char delay multiplier for this segment (2 = twice as slow) */
  slow?: number;
};

type Ctx = {
  progress: number;
  starts: Record<string, number>;
  total: number;
  paused: boolean;
  rate: number;
  setPaused: (p: boolean) => void;
  cycleRate: () => void;
  seek: (n: number) => void;
};
const TypeCtx = createContext<Ctx>({
  progress: Infinity,
  starts: {},
  total: 0,
  paused: false,
  rate: 1,
  setPaused: () => {},
  cycleRate: () => {},
  seek: () => {},
});

const RATES = [1, 2, 4, 0.5];
/** Elements inside this selector don't trigger "click anywhere to skip". */
export const CONTROLS_SELECTOR = "[data-tw-controls]";

export function TypewriterProvider({
  segments,
  speed,
  onDone,
  children,
}: {
  segments: Segment[];
  speed: number;
  onDone?: () => void;
  children: ReactNode;
}) {
  const reduced = useMemo(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches, []);
  const { starts, total, pauses, mult } = useMemo(() => {
    const starts: Record<string, number> = {};
    const pauses: Record<number, number> = {};
    const mult: number[] = []; // per-character speed multiplier
    let i = 0;
    for (const s of segments) {
      starts[s.id] = i;
      if (s.pause) pauses[i] = s.pause;
      for (let k = 0; k < s.text.length; k++) mult.push(s.slow ?? 1);
      i += s.text.length;
    }
    return { starts, total: i, pauses, mult };
  }, [segments]);

  const [progress, setProgressRaw] = useState(reduced ? total : 0);
  const [paused, setPaused] = useState(false);
  const [rate, setRate] = useState(1);
  const clamp = (n: number) => Math.max(0, Math.min(total, Math.round(n)));
  const seek = (n: number) => setProgressRaw(clamp(n));
  const cycleRate = () => setRate((r) => RATES[(RATES.indexOf(r) + 1) % RATES.length]);
  const progressRef = useRef(progress);
  progressRef.current = progress;

  useEffect(() => {
    if (progress >= total) {
      onDone?.();
      return;
    }
    if (paused) return;
    const jitter = (speed * (mult[progress] ?? 1) * (0.6 + Math.random() * 0.8)) / rate;
    const id = setTimeout(() => setProgressRaw((p) => p + 1), (pauses[progress] ?? 0) / rate + jitter);
    return () => clearTimeout(id);
  }, [progress, total, pauses, mult, speed, rate, paused, onDone]);

  // While typing: click/tap or any key skips; Space pauses; ←/→ scrub.
  // Scroll wheel scrubs any time (down = forward, up = rewind).
  useEffect(() => {
    const inControls = (t: EventTarget | null) => t instanceof Element && !!t.closest(CONTROLS_SELECTOR);
    const typing = () => progressRef.current < total;
    const onKey = (e: KeyboardEvent) => {
      if (!typing() || e.metaKey || e.ctrlKey || e.altKey) return;
      // a focused control keeps its own Space/arrow behaviour; every other key still skips
      if (inControls(e.target) && [" ", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) return;
      if (e.key === " ") {
        e.preventDefault();
        setPaused((p) => !p);
      } else if (e.key === "ArrowLeft") {
        setProgressRaw((p) => clamp(p - 8));
      } else if (e.key === "ArrowRight") {
        setProgressRaw((p) => clamp(p + 8));
      } else if (e.key !== "Tab" && e.key !== "Shift") {
        setProgressRaw(total);
      }
    };
    const onDown = (e: PointerEvent) => {
      if (typing() && !inControls(e.target)) setProgressRaw(total);
    };
    let acc = 0;
    const onWheel = (e: WheelEvent) => {
      const scroller = e.target instanceof Element ? e.target.closest(".main") : null;
      if (scroller && scroller.scrollHeight > scroller.clientHeight) return; // let real scrolling win
      acc += e.deltaY;
      const step = Math.trunc(acc / 12);
      if (step) {
        acc -= step * 12;
        setProgressRaw((p) => clamp(p + step));
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("wheel", onWheel, { passive: true });
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("wheel", onWheel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [total]);

  return (
    <TypeCtx.Provider value={{ progress, starts, total, paused, rate, setPaused, cycleRate, seek }}>
      {children}
    </TypeCtx.Provider>
  );
}

/** Renders one segment's text, typed according to the shared timeline. */
export function Typed({
  id,
  text,
  className,
  typedClassName,
}: {
  id: string;
  text: string;
  className?: string;
  /** class applied only to the already-typed characters (e.g. an underline) */
  typedClassName?: string;
}) {
  const { progress, starts } = useContext(TypeCtx);
  const start = starts[id] ?? 0;
  const n = Math.max(0, Math.min(text.length, progress - start));
  const active = progress >= start && progress < start + text.length;
  return (
    <span className={className}>
      {typedClassName ? <span className={typedClassName}>{text.slice(0, n)}</span> : text.slice(0, n)}
      {active && <span className="type-caret" />}
      <span className="type-ghost">{text.slice(n)}</span>
    </span>
  );
}

/** True once the timeline has reached the given segment. */
export function useStarted(id: string) {
  const { progress, starts } = useContext(TypeCtx);
  return progress >= (starts[id] ?? 0);
}

export function useTypingDone() {
  const { progress, total } = useContext(TypeCtx);
  return progress >= total;
}

/** Raw access to the shared timeline (progress, total, seek, …). */
export function useTypewriter() {
  return useContext(TypeCtx);
}

/**
 * Edge-mounted progress rail. `bottom` = full-width bar flush to the bottom of
 * the viewport; `side` = thin vertical rail on the right edge. Click/drag to scrub.
 */
export function ProgressRail({ orientation, hidden }: { orientation: "bottom" | "side"; hidden?: boolean }) {
  const { progress, total, seek } = useContext(TypeCtx);
  const ref = useRef<HTMLDivElement>(null);
  const pct = total ? (Math.min(progress, total) / total) * 100 : 100;

  const seekFromPointer = (e: React.PointerEvent) => {
    const r = ref.current!.getBoundingClientRect();
    const t = orientation === "bottom" ? (e.clientX - r.left) / r.width : (e.clientY - r.top) / r.height;
    seek(Math.max(0, Math.min(1, t)) * total);
  };

  return (
    <div
      ref={ref}
      className={`tw-rail tw-rail-${orientation} ${hidden ? "is-leaving" : ""}`}
      data-tw-controls
      role="slider"
      aria-label="Scrub intro"
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={Math.min(progress, total)}
      tabIndex={hidden ? -1 : 0}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        seekFromPointer(e);
      }}
      onPointerMove={(e) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) seekFromPointer(e);
      }}
      style={{ "--pct": `${pct}%` } as React.CSSProperties}
    >
      <span className="tw-rail-track" />
      <span className="tw-rail-fill" />
      <span className="tw-rail-thumb" />
    </div>
  );
}

/** Scrub bar for the intro: shows progress, drag to scrub. */
export function TypewriterControls({ className = "" }: { className?: string }) {
  const { progress, total, seek } = useContext(TypeCtx);
  const pct = total ? (Math.min(progress, total) / total) * 100 : 100;
  return (
    <div className={`tw-controls ${className}`} data-tw-controls>
      <input
        className="tw-scrub"
        type="range"
        min={0}
        max={total}
        value={Math.min(progress, total)}
        onChange={(e) => seek(Number(e.target.value))}
        aria-label="Scrub intro"
        style={{ "--pct": `${pct}%` } as React.CSSProperties}
      />
    </div>
  );
}
