import { useEffect, useRef, useState } from "react";
import { FiGithub, FiInstagram, FiLinkedin, FiSend } from "react-icons/fi";

const socials = [
  { href: "https://www.linkedin.com/in/notwz/", label: "LinkedIn", Icon: FiLinkedin },
  { href: "https://github.com/wizhaaa", label: "GitHub", Icon: FiGithub },
  { href: "https://www.instagram.com/notwillzhang/", label: "Instagram", Icon: FiInstagram },
  { href: "mailto:wz282@cornell.edu", label: "Email", Icon: FiSend },
];

const fmtTime = (timeZone?: string) =>
  new Date().toLocaleTimeString("en-US", { timeZone, hour: "2-digit", minute: "2-digit" });

/** "06:15 PM" → 06<blinking :>15 PM */
function Clock({ value }: { value: string }) {
  const [h, rest] = value.split(":");
  return (
    <>
      {h}
      <span className="blink">:</span>
      {rest}
    </>
  );
}

/** [east coast time, visitor's local time], refreshed every 15s. */
function useTimes() {
  const fmt = () => [fmtTime("America/New_York"), fmtTime()] as const;
  const [t, setT] = useState(fmt);
  useEffect(() => {
    const id = setInterval(() => setT(fmt()), 15_000);
    return () => clearInterval(id);
  }, []);
  return t;
}

/** Slot in the middle of the footer's top line. Pages can portal into it (see Home). */
export const FOOTER_SLOT_ID = "footer-line-slot";

export default function Footer() {
  const [myTime, yourTime] = useTimes();
  const footerRef = useRef<HTMLElement>(null);
  const slotRef = useRef<HTMLDivElement>(null);

  // The top line gets a gap exactly as wide as whatever is in the slot (0 = solid line).
  useEffect(() => {
    const slot = slotRef.current;
    const footer = footerRef.current;
    if (!slot || !footer) return;
    const ro = new ResizeObserver(() => footer.style.setProperty("--line-gap", `${slot.offsetWidth}px`));
    ro.observe(slot);
    return () => ro.disconnect();
  }, []);

  return (
    <footer className="footer" ref={footerRef}>
      <div className="footer-slot" id={FOOTER_SLOT_ID} ref={slotRef} />
      <span className="footer-copy">made by will</span>
      <span className="footer-time">
        <span>
          NYC/DC <Clock value={myTime} />
        </span>
        <span>
          YOUR TIME <Clock value={yourTime} />
        </span>
      </span>
      <div className="footer-icons">
        {socials.map(({ href, label, Icon }) => (
          <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label}>
            <Icon size={18} />
          </a>
        ))}
      </div>
    </footer>
  );
}
