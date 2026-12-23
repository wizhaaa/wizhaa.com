// 404: terminal-style "no such file or directory" for unknown routes.
import { Link, useLocation } from "react-router";
import { useSeo } from "../components/useSeo";

export default function NotFound() {
  const { pathname } = useLocation();
  const path = `~${decodeURIComponent(pathname)}`;
  useSeo({ title: "404 — Will Zhang", description: "This page doesn't exist.", path: pathname, noindex: true });
  return (
    <section className="nf">
      <p className="ls-cmd r-cmd">
        <span className="prompt-user">will@wizhaa</span>
        <span className="prompt-path">:~/.</span>
        <span className="prompt-sigil"> $ </span>
        <span className="prompt-cmd">cd {path}</span>
      </p>
      <p className="nf-err">
        zsh: no such file or directory: <span className="nf-path">{path}</span>
      </p>

      <h1 className="nf-code">404</h1>
      <p className="nf-sub">this page wandered off. try one of these instead:</p>

      <nav className="nf-links">
        <Link className="r-btn is-primary" to="/">
          <span className="cta-sigil">$</span> cd ~
        </Link>
        <Link className="r-btn" to="/work">
          ls ~/projects
        </Link>
        <Link className="r-btn" to="/info">
          cat about.txt
        </Link>
      </nav>

      <p className="ls-cmd nf-prompt">
        <span className="prompt-user">will@wizhaa</span>
        <span className="prompt-path">:~/.</span>
        <span className="prompt-sigil"> $ </span>
        <span className="type-caret is-idle" />
      </p>
    </section>
  );
}
