const projects = [
  { name: "cornell reviews", date: "2024.oct", des: "hub for students to explore courses freely.", link: "https://www.cureviews.org/", img: "/cureviews.jpg" },
  { name: "china delight", date: "2021.may", des: "a modern customer experience coupled with business-facing analytics.", link: "https://www.chinadelightmd.com/", img: "/chinad.jpg" },
  { name: "camlmon", date: "2022.mar", des: "recreating pokemon — a childhood classic.", link: "https://github.com/wizhaaa/camlmon", img: "/camlmon.jpg" },
  { name: "zing", date: "2023.jan", des: "reimagining administration tools with automation.", link: "https://zing-lsc-prod.web.app/", img: "/lsc.jpg" },
  { name: "d@c", date: "2022.jan", des: "home for all things design at cornell university.", link: "https://www.cudesign.io/", img: "/d@c.jpg" },
  { name: "pupil", date: "2022.may", des: "discovering untapped potential with students and mentors.", link: "https://getpupil.com/", img: "/pupil.jpg" },
];

export default function Work() {
  return (
    <section className="work">
      <h1 className="work-title serif">Featured Projects</h1>
      <ul className="work-grid">
        {projects.map((p) => (
          <li key={p.name}>
            <a className="work-card" href={p.link} target="_blank" rel="noreferrer">
              <div className="work-thumb">
                <img src={p.img} alt="" loading="lazy" />
              </div>
              <div className="work-meta">
                <h2 className="serif">
                  {p.name} <sup>{p.date}</sup>
                </h2>
                <p>{p.des}</p>
              </div>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
