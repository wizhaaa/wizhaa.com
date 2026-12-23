import { useEffect, useState } from "react";
import { FiGithub, FiInstagram, FiLinkedin, FiSend } from "react-icons/fi";

export const socials = [
  { href: "https://www.linkedin.com/in/notwz/", label: "LinkedIn", Icon: FiLinkedin },
  { href: "https://github.com/wizhaaa", label: "GitHub", Icon: FiGithub },
  { href: "https://www.instagram.com/notwillzhang/", label: "Instagram", Icon: FiInstagram },
  { href: "mailto:wz282@cornell.edu", label: "Email", Icon: FiSend },
];

const fmtTime = (timeZone?: string) =>
  new Date().toLocaleTimeString("en-US", { timeZone, hour: "2-digit", minute: "2-digit" });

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

function useTimes() {
  const fmt = () => [fmtTime("America/New_York"), fmtTime()] as const;
  const [t, setT] = useState(fmt);
  useEffect(() => {
    const id = setInterval(() => setT(fmt()), 15_000);
    return () => clearInterval(id);
  }, []);
  return t;
}

export default function Footer() {
  const [myTime, yourTime] = useTimes();
  return (
    <footer className="footer">
      <span className="footer-copy">made by will</span>
      <span className="footer-time">
        <span className="footer-zone">
          <span className="footer-label">NYC/DC</span> <Clock value={myTime} />
        </span>
        <span className="footer-zone">
          <span className="footer-label">YOUR TIME</span> <Clock value={yourTime} />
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
