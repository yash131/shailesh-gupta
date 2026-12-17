import {
  Clock,
  GraduationCap,
  Database,
  Workflow,
  Receipt,
  Users,
  Headphones,
  Briefcase,
  Award,
  Camera,
  CookingPot,
  Music,
  ArrowUp,
  Download,
} from "lucide-react";
import {
  Shell,
  JellyButton,
  JellyCard,
  JellyAccordion,
} from "../components/jelly/ui";
import Hero from "../components/sections/Hero";
import { Skills, Contact } from "../components/sections/Interactive";
import * as d from "../data/portfolio";
const icons = [
  Clock,
  GraduationCap,
  Database,
  Workflow,
  Receipt,
  Users,
  Headphones,
  Briefcase,
];
export default function Page() {
  return (
    <Shell>
      <main>
        <Hero />
        <section id="about">
          <div className="eyebrow">About me</div>
          <h2>
            Shailesh <em>Gupta</em>
          </h2>
          <p className="lead">{d.about}</p>
          <div className="bento">
            {d.highlights.map((s, i) => {
              const Icon = icons[i];
              return (
                <JellyCard key={s}>
                  <Icon />
                  <h3>{s}</h3>
                </JellyCard>
              );
            })}
          </div>
          <div className="chips">
            {d.strengths.map((s) => (
              <span key={s}>{s}</span>
            ))}
          </div>
        </section>
        <section id="experience">
          <div className="eyebrow">Experience</div>
          <h2>
            Career <em>timeline</em>
          </h2>
          <div className="timeline">
            <div className="stream" />
            {d.roles.map(([company, role, date, ...tasks], i) => (
              <JellyCard key={company}>
                <JellyAccordion
                  open={!i}
                  title={
                    <span>
                      <small>{date}</small>
                      <strong>{company}</strong>
                      {role}
                    </span>
                  }
                >
                  <ul>
                    {tasks.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                </JellyAccordion>
              </JellyCard>
            ))}
          </div>
        </section>
        <section id="expertise">
          <div className="eyebrow">Expertise</div>
          <h2>
            Tools &amp; <em>skills</em>
          </h2>
          <Skills />
          <h2>
            Professional <em>capabilities</em>
          </h2>
          <div className="tiles">
            {d.capabilities.map(([title, text]) => (
              <JellyCard key={title}>
                <i className="gem" />
                <JellyAccordion title={<strong>{title}</strong>}>
                  {text}
                </JellyAccordion>
              </JellyCard>
            ))}
          </div>
        </section>
        {[d.education, d.certifications].map((items, i) => (
          <section id={i ? "certifications" : "education"} key={i}>
            <div className="eyebrow">{i ? "Certifications" : "Education"}</div>
            <h2>
              {i ? "Training & " : "Academic "}
              <em>{i ? "certifications" : "background"}</em>
            </h2>
            <div className={"tiles " + (i ? "two" : "")}>
              {items.map(([title, sub]) => (
                <JellyCard key={title}>
                  {i ? <Award /> : <GraduationCap />}
                  <h3>{title}</h3>
                  <p>{sub}</p>
                </JellyCard>
              ))}
            </div>
            {i === 1 && (
              <div className="interests">
                <h3>Beyond work</h3>
                {[Camera, CookingPot, Music].map((Icon, j) => (
                  <span key={j}>
                    <Icon />
                    {d.interests[j]}
                  </span>
                ))}
                <span>Languages · {d.languages.join(" & ")}</span>
              </div>
            )}
          </section>
        ))}
        <Contact />
      </main>
      <footer>
        <div className="cv-panel">
          <div>
            <h2>Shailesh Gupta’s CV</h2>
            <p>Professional experience, skills and education · 2 pages</p>
          </div>
          <a
            className="btn gold cv-download"
            href={d.cv}
            download="Shailesh_Gupta_CV.pdf"
          >
            <span className="skin" aria-hidden="true" />
            <span className="label">
              <Download aria-hidden="true" /> Download CV (PDF)
            </span>
          </a>
        </div>
        <span>© {d.name}</span>
        <JellyButton kind="flat" href="#home">
          Back to top <ArrowUp />
        </JellyButton>
      </footer>
    </Shell>
  );
}
