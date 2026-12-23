// Resume: web version of the resume with a download for /resume.pdf. Wrap numbers in **…** to highlight them.
import { Fragment, type ReactNode } from "react";
import { useSeo } from "../components/useSeo";

type Role = { org: string; title: string; place: string; when: string; points: string[] };

const experience: Role[] = [
  {
    org: "Amazon Web Services",
    title: "Software Engineer",
    place: "Washington, DC",
    when: "May 2025 — Present",
    points: [
      "Launched Mycroft, the new foundational ingestion and storage layer for all events, sustaining peak **2.1B events/min** across all commercial AWS regions. Re-architected onto Iceberg/S3 Tables with Parquet + ZSTD, replacing the legacy store and cutting storage **81%** (542 PB → 102 PB) and compute **76%** (~59K → ~14K vCPUs).",
      "Built a high-throughput distributed pipeline to backfill historical API event data into customer log destinations, scaling to **2B events/day** via multi-stage SQS/DynamoDB worker fan-out and ORC-based chunked delivery.",
      "Launched AWS Assurance at **re:Invent**, a new multi-cloud compliance service automating assessments across **15+** frameworks (SOC 2, ISO 27001, FedRAMP) with continuous resource discovery, automated evidence collection, and an LLM-powered assistant on Amazon Bedrock and AgentCore, and built its AWS Organizations integration to scale onboarding to **thousands of accounts**.",
    ],
  },
  {
    org: "Amazon Web Services",
    title: "Software Engineer Intern",
    place: "Washington, DC",
    when: "May — Aug 2024",
    points: [
      "Designed and implemented Query Bridge for AWS CloudTrail Lake, enabling **53,000+** organizations to query and analyze audit data across services for unified security and compliance workflows.",
      "Engineered distributed query infrastructure on EMR (Presto) integrating AWS Glue, S3, and Lake Formation.",
      "Extended the query translation layer to support federated multi-source queries across Presto and Hive, improving interoperability and reducing operational overhead.",
    ],
  },
  {
    org: "Millennium Management",
    title: "Software Engineer Intern",
    place: "New York, NY",
    when: "Jan — May 2024",
    points: [
      "Built a real-time Value at Risk (VaR) analytics platform across **200,000+** securities for low-latency portfolio risk analysis.",
      "Optimized backend APIs with query indexing and caching to serve **10 years** of historical PnL with sub-second latency during peak trading hours.",
    ],
  },
  {
    org: "Design Tech Initiative",
    title: "Software Developer",
    place: "Ithaca, NY",
    when: "Oct 2021 — Dec 2023",
    points: [
      "Led a **6-engineer** team scaling a course review platform serving **2,300+** MAUs, driving **41%** traffic growth.",
      "Shipped a collaborative-filtering recommendation engine and GPT-powered review summaries, increasing engagement **19%**.",
    ],
  },
  {
    org: "Yonsei University",
    title: "Student Research Assistant — NLP / FinTech",
    place: "Seoul, South Korea",
    when: "Jun — Aug 2023",
    points: [
      "Developed a Python NLP pipeline using VADER sentiment analysis to score Fortune 500 news at scale.",
      "Built data workflows correlating sentiment trends with market data for quantitative analysis.",
    ],
  },
];

const leadership: Role = {
  org: "Association of Computer Science Undergraduates",
  title: "President",
  place: "Ithaca, NY",
  when: "Sep 2022 — May 2024",
  points: [
    "Directed **40+** officers and a **$10,000** budget to scale academic and technical programming for **700+** members — sponsorships, research events, workshops, and hackathons.",
  ],
};

const skills: [string, string[]][] = [
  ["languages", ["Java", "Python", "C++", "TypeScript", "SQL"]],
  ["frameworks", ["React", "Node.js", "Express", "Next.js", "Pandas"]],
  ["aws", ["CloudTrail", "CloudWatch", "EMR", "Glue", "S3", "Lake Formation", "EC2", "Kinesis"]],
  ["data", ["MongoDB", "PostgreSQL", "Presto", "Firebase", "MySQL"]],
  ["tools", ["Git", "Unit Tests", "REST", "Tableau", "Figma"]],
];

const coursework = [
  "Algorithms",
  "Machine Learning",
  "Artificial Intelligence",
  "Operating Systems",
  "Database Systems",
  "Computer Vision",
  "NLP",
  "Computer Networks",
  "Functional Programming",
  "Game Theory",
];

function rich(text: string): ReactNode {
  return text.split(/\*\*(.+?)\*\*/g).map((part, i) =>
    i % 2 ? (
      <strong key={i} className="r-num">
        {part}
      </strong>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}

function RoleBlock({ r }: { r: Role }) {
  return (
    <article className="r-role">
      <header className="r-role-head">
        <h3>
          <span className="r-org">{r.org}</span>
          <span className="r-title">{r.title}</span>
        </h3>
        <p className="r-when">
          {r.when}
          <span className="r-place">{r.place}</span>
        </p>
      </header>
      <ul className="r-points">
        {r.points.map((p) => (
          <li key={p}>{rich(p)}</li>
        ))}
      </ul>
    </article>
  );
}

export default function Resume() {
  useSeo({ title: "Resume — Will Zhang", description: "Will Zhang's resume: software engineer at AWS (CloudTrail, AWS Assurance), previously Millennium Management. Cornell CS & Economics.", path: "/resume" });
  return (
    <section className="resume">
      <p className="ls-cmd r-cmd">
        <span className="prompt-user">will@wizhaa</span>
        <span className="prompt-path">:~/.</span>
        <span className="prompt-sigil"> $ </span>
        <span className="prompt-cmd">cat resume.md</span>
        <span className="type-caret is-idle prompt-caret" />
      </p>

      <div className="r-grid">
        <aside className="r-side">
          <h1 className="r-name">William Zhang</h1>
          <p className="r-contact">
            <a href="mailto:will@wizhaa.com">will@wizhaa.com</a>
            <a href="https://www.linkedin.com/in/notwz/" target="_blank" rel="noreferrer">
              linkedin.com/in/notwz
            </a>
          </p>

          <div className="r-actions">
            <a className="r-btn is-primary" href="/resume.pdf" download="William-Zhang-Resume.pdf">
              <span className="cta-sigil">$</span> download resume.pdf <span aria-hidden>↓</span>
            </a>
            <a className="r-btn" href="/resume.pdf" target="_blank" rel="noreferrer">
              open ↗
            </a>
          </div>

          <div className="r-block is-edu">
            <h2 className="r-h">education</h2>
            <p className="r-edu">
              <strong>Cornell University</strong>
              <span>BA Computer Science & Economics</span>
              <span className="r-dim">Data Science & Business minors · GPA 3.8</span>
              <span className="r-dim">Ithaca, NY · May 2025</span>
            </p>
            <p className="r-tags is-plain">
              {coursework.map((c) => (
                <span key={c}>{c}</span>
              ))}
            </p>
          </div>

          <div className="r-block">
            <h2 className="r-h">skills</h2>
            <dl className="r-skills">
              {skills.map(([k, v]) => (
                <Fragment key={k}>
                  <dt>{k}</dt>
                  <dd className="r-tags">
                    {v.map((s) => (
                      <span key={s}>{s}</span>
                    ))}
                  </dd>
                </Fragment>
              ))}
            </dl>
          </div>
        </aside>

        <div className="r-main">
          <h2 className="r-h">experience</h2>
          {experience.map((r) => (
            <RoleBlock key={r.org + r.title} r={r} />
          ))}
          <h2 className="r-h">leadership</h2>
          <RoleBlock r={leadership} />
        </div>
      </div>
    </section>
  );
}
