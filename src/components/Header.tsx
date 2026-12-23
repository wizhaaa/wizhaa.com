import { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router";
import { FiMenu, FiX } from "react-icons/fi";
import { socials } from "./Footer";
import { useTheme } from "./useTheme";

const links = [
  { to: "/", label: "~/.", path: "~" },
  { to: "/work", label: "Work", path: "~/work" },
  { to: "/info", label: "Info", path: "~/info" },
  { to: "/resume", label: "Resume", path: "~/resume" },
  { to: "/connect", label: "Connect", path: "~/connect" },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const { theme, toggle } = useTheme();
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="header">
      <div className="brand">
        <button
          type="button"
          className="brand-dot"
          onClick={toggle}
          aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
          title={`${theme === "dark" ? "light" : "dark"} mode`}
        />
        <NavLink to="/" className="brand-name">
          will zhang
        </NavLink>
      </div>

      <button
        className="menu-btn"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        {open ? <FiX size={22} /> : <FiMenu size={22} />}
      </button>

      <nav className="nav">
        {links.map((l) => (
          <NavLink key={l.to} to={l.to} end>
            {l.label}
          </NavLink>
        ))}
      </nav>

      <div className={`sheet ${open ? "is-open" : ""}`} aria-hidden={!open} inert={!open}>
        <p className="sheet-cmd">
          <span className="prompt-user">will@wizhaa</span>
          <span className="prompt-path">:~/.</span>
          <span className="prompt-sigil"> $ </span>
          <span className="prompt-cmd">cd</span>
        </p>
        <nav className="sheet-links">
          {links.map((l, i) => (
            <NavLink key={l.to} to={l.to} end className="sheet-link" style={{ transitionDelay: open ? `${80 + i * 50}ms` : "0ms" }}>
              <span className="sheet-num">{String(i + 1).padStart(2, "0")}</span>
              <span className="sheet-label">{l.label}</span>
              <span className="sheet-path">{l.path}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sheet-foot" style={{ transitionDelay: open ? "300ms" : "0ms" }}>
          <button type="button" className="sheet-theme" onClick={toggle}>
            <span className="brand-dot" aria-hidden /> {theme} mode
          </button>
          <div className="sheet-socials">
            {socials.map(({ href, label, Icon }) => (
              <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label}>
                <Icon size={20} />
              </a>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
}
