import { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router";
import { FiMenu, FiX } from "react-icons/fi";
import { useTheme } from "./useTheme";

const links = [
  { to: "/", label: "~/." },
  { to: "/work", label: "Work" },
  { to: "/info", label: "Info" },
  { to: "/resume", label: "Resume" },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const { theme, toggle } = useTheme();
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);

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
