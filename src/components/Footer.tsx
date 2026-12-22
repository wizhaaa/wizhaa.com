import { useEffect, useState } from "react";
import { FiGithub, FiInstagram, FiLinkedin, FiSend } from "react-icons/fi";

const socials = [
  { href: "https://www.linkedin.com/in/notwz/", label: "LinkedIn", Icon: FiLinkedin },
  { href: "https://github.com/wizhaaa", label: "GitHub", Icon: FiGithub },
  { href: "https://www.instagram.com/notwillzhang/", label: "Instagram", Icon: FiInstagram },
  { href: "mailto:wz282@cornell.edu", label: "Email", Icon: FiSend },
];

function useEastCoastTime() {
  const fmt = () =>
    new Date().toLocaleTimeString("en-US", {
      timeZone: "America/New_York",
      hour: "2-digit",
      minute: "2-digit",
    });
  const [t, setT] = useState(fmt);
  useEffect(() => {
    const id = setInterval(() => setT(fmt()), 15_000);
    return () => clearInterval(id);
  }, []);
  return t;
}

export default function Footer() {
  const time = useEastCoastTime();
  return (
    <footer className="footer">
      <span className="footer-copy">© {new Date().getFullYear()} William Zhang</span>
      <span className="footer-time">NYC {time}</span>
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
