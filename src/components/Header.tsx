import { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router";
import { FiMenu, FiX } from "react-icons/fi";

const links = [
  { to: "/", label: "~/." },
  { to: "/work", label: "Work" },
  { to: "/about", label: "Info" },
  { to: "/resume", label: "Resume" },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);

  return (
    <header className="header">
      <NavLink to="/" className="brand" aria-label="Home">
        <span className="brand-dot" />
        <span className="brand-name">will zhang</span>
      </NavLink>

      <button
        className="menu-btn"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        {open ? <FiX size={22} /> : <FiMenu size={22} />}
      </button>

      <nav className={`nav ${open ? "is-open" : ""}`}>
        {links.map((l) => (
          <NavLink key={l.to} to={l.to} end>
            {l.label}
          </NavLink>
        ))}
      </nav>
    </header>
  );
}
