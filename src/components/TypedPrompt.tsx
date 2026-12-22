import { useEffect, useState } from "react";

/** `will@wizhaa:~/. $ whoami█` — types the command, then calls onDone. */
export default function TypedPrompt({ command, onDone }: { command: string; onDone?: () => void }) {
  const reduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const [n, setN] = useState(reduced ? command.length : 0);

  useEffect(() => {
    if (n >= command.length) {
      const id = setTimeout(() => onDone?.(), reduced ? 0 : 350);
      return () => clearTimeout(id);
    }
    const id = setTimeout(() => setN((v) => v + 1), n === 0 ? 600 : 85 + Math.random() * 70);
    return () => clearTimeout(id);
  }, [n, command, onDone, reduced]);

  return (
    <p className="prompt" aria-label={`will@wizhaa:~/. $ ${command}`}>
      <span className="prompt-user">will@wizhaa</span>
      <span className="prompt-path">:~/.</span>
      <span className="prompt-sigil"> $ </span>
      <span className="prompt-cmd">{command.slice(0, n)}</span>
      <span className="prompt-caret" />
    </p>
  );
}
