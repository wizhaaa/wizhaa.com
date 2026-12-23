// Connect: LinkedIn plus an email composer that opens a prefilled mailto: draft.
import { useState } from "react";
import { FiCheck, FiCopy, FiLinkedin, FiMail } from "react-icons/fi";
import { useSeo } from "../components/useSeo";

const EMAIL = "will@wizhaa.com";
const LINKEDIN = "https://www.linkedin.com/in/notwz/";

const topics = {
  opportunity: {
    label: "an opportunity",
    subject: "Opportunity — via wizhaa.com",
    body: "Hi Will,\n\nI came across your website and wanted to connect and chat about a potential opportunity.\n\n\nBest,\n",
  },
  collab: {
    label: "a collaboration",
    subject: "Let's build something — via wizhaa.com",
    body: "Hi Will,\n\nI saw your website and had an idea I'd love to collaborate on.\n\n\nBest,\n",
  },
  hi: {
    label: "just saying hi",
    subject: "Hi from wizhaa.com",
    body: "Hi Will,\n\nI saw your website and wanted to say hi!\n\n\nBest,\n",
  },
} as const;

type Topic = keyof typeof topics;

export default function Connect() {
  useSeo({ title: "Connect — Will Zhang", description: "Get in touch with Will Zhang on LinkedIn or by email about opportunities, collaborations, or just to say hi.", path: "/connect" });
  const [topic, setTopic] = useState<Topic>("opportunity");
  const [body, setBody] = useState<string>(topics.opportunity.body);
  const [copied, setCopied] = useState(false);

  const pick = (t: Topic) => {
    if (body === topics[topic].body) setBody(topics[t].body);
    setTopic(t);
  };

  const mailto = `mailto:${EMAIL}?subject=${encodeURIComponent(topics[topic].subject)}&body=${encodeURIComponent(body)}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {}
  };

  return (
    <section className="connect">
      <p className="ls-cmd r-cmd">
        <span className="prompt-user">will@wizhaa</span>
        <span className="prompt-path">:~/.</span>
        <span className="prompt-sigil"> $ </span>
        <span className="prompt-cmd">./connect.sh</span>
        <span className="type-caret is-idle prompt-caret" />
      </p>

      <h1 className="info-lede cx-lede">let's talk — pick whatever's easiest.</h1>

      <div className="cx-grid">
        <a className="cx-card" href={LINKEDIN} target="_blank" rel="noreferrer">
          <span className="cx-icon">
            <FiLinkedin size={20} />
          </span>
          <span className="cx-title">LinkedIn</span>
          <span className="cx-sub">connect or send me a message</span>
          <span className="cx-cta">
            <span className="cta-sigil">$</span> open linkedin.com/in/notwz ↗
          </span>
        </a>

        <div className="cx-card is-mail">
          <span className="cx-icon">
            <FiMail size={20} />
          </span>
          <span className="cx-title">Email</span>
          <span className="cx-sub">
            {EMAIL}
            <button type="button" className="cx-copy" onClick={copy} aria-label="Copy email address">
              {copied ? <FiCheck size={13} /> : <FiCopy size={13} />}
              {copied ? "copied" : "copy"}
            </button>
          </span>

          <div className="cx-topics" role="radiogroup" aria-label="Topic">
            <span className="cx-k">re:</span>
            {(Object.keys(topics) as Topic[]).map((t) => (
              <button
                key={t}
                type="button"
                role="radio"
                aria-checked={topic === t}
                className={`cx-chip ${topic === t ? "is-on" : ""}`}
                onClick={() => pick(t)}
              >
                {topics[t].label}
              </button>
            ))}
          </div>

          <div className="cx-field">
            <span className="cx-k">subject</span>
            <span className="cx-subject">{topics[topic].subject}</span>
          </div>
          <textarea className="cx-body" value={body} onChange={(e) => setBody(e.target.value)} rows={8} aria-label="Message" />

          <a className="r-btn is-primary cx-send" href={mailto}>
            <span className="cta-sigil">$</span> send via mail app ↗
          </a>
        </div>
      </div>
    </section>
  );
}
