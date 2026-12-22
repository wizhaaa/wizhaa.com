import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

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

type Ctx = { progress: number; starts: Record<string, number>; total: number };
const TypeCtx = createContext<Ctx>({ progress: Infinity, starts: {}, total: 0 });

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

  const [progress, setProgress] = useState(reduced ? total : 0);

  useEffect(() => {
    if (progress >= total) {
      onDone?.();
      return;
    }
    const jitter = speed * (mult[progress] ?? 1) * (0.6 + Math.random() * 0.8);
    const id = setTimeout(() => setProgress((p) => p + 1), (pauses[progress] ?? 0) + jitter);
    return () => clearTimeout(id);
  }, [progress, total, pauses, mult, speed, onDone]);

  // click / key anywhere to skip
  useEffect(() => {
    const skip = () => setProgress(total);
    window.addEventListener("keydown", skip);
    window.addEventListener("pointerdown", skip);
    return () => {
      window.removeEventListener("keydown", skip);
      window.removeEventListener("pointerdown", skip);
    };
  }, [total]);

  return <TypeCtx.Provider value={{ progress, starts, total }}>{children}</TypeCtx.Provider>;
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
