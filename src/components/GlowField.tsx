import { useEffect, useRef } from "react";

/**
 * Soft purple glow that eases toward the pointer, plus a film-grain overlay.
 * Sits behind page content (z-index -1) so the memoji's blend picks it up.
 */
export default function GlowField() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const target = { x: window.innerWidth * 0.7, y: window.innerHeight * 0.45 };
    const pos = { ...target };
    let raf = 0;

    const onMove = (e: PointerEvent) => {
      target.x = e.clientX;
      target.y = e.clientY;
    };
    const tick = () => {
      const k = reduced ? 1 : 0.08;
      pos.x += (target.x - pos.x) * k;
      pos.y += (target.y - pos.y) * k;
      el.style.setProperty("--gx", `${pos.x}px`);
      el.style.setProperty("--gy", `${pos.y}px`);
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="glow-field" ref={ref} aria-hidden>
      <div className="glow-grain" />
    </div>
  );
}
